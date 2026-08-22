const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function getTodaySalesSummaryForTest(restaurantId, branchId) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const paidOrdersToday = await prisma.order.findMany({
    where: {
      restaurantId: restaurantId,
      branchId: branchId,
      status: { in: ["PAID", "COMPLETED"] },
      OR: [
        { paidAt: { gte: startOfToday, lte: endOfToday } },
        { paidAt: null, updatedAt: { gte: startOfToday, lte: endOfToday } },
      ],
    },
    select: {
      totalAmount: true,
      paymentMethod: true,
    },
  });

  let todaySales = 0;
  let upiSales = 0;
  let cashSales = 0;
  let cardSales = 0;

  for (const order of paidOrdersToday) {
    const amt = order.totalAmount || 0;
    todaySales += amt;

    const method = (order.paymentMethod || "").toUpperCase();
    if (method === "UPI") {
      upiSales += amt;
    } else if (method === "CASH") {
      cashSales += amt;
    } else if (method === "CARD") {
      cardSales += amt;
    } else {
      cashSales += amt;
    }
  }

  const todayBillsCount = paidOrdersToday.length;

  const upiPercent = todaySales > 0 ? Math.round((upiSales / todaySales) * 100) : 0;
  const cashPercent = todaySales > 0 ? Math.round((cashSales / todaySales) * 100) : 0;
  const cardPercent = todaySales > 0 ? Math.round((cardSales / todaySales) * 100) : 0;

  return {
    todaySales,
    todayBillsCount,
    upiSales,
    cashSales,
    cardSales,
    upiPercent,
    cashPercent,
    cardPercent,
  };
}

async function runBillingSalesSummaryTest() {
  console.log("\n========================================================");
  console.log("🚀 TESTING BILLING SALES & PAYMENT SUMMARY SYSTEM");
  console.log("========================================================\n");

  try {
    // 1. Setup Test Entities
    console.log("Step 1: Setting up Test Entities...");

    let owner = await prisma.user.findFirst({
      where: { role: "RESTAURANT_OWNER" },
    });

    if (!owner) {
      owner = await prisma.user.create({
        data: {
          supabaseId: `sales-owner-${Date.now()}`,
          email: `sales-owner-${Date.now()}@restomind.ai`,
          fullName: "Sales Summary Owner",
          role: "RESTAURANT_OWNER",
        },
      });
    }

    let restaurant = await prisma.restaurant.findFirst({
      where: { ownerId: owner.id },
    });

    if (!restaurant) {
      restaurant = await prisma.restaurant.create({
        data: {
          name: "Sales Test Diner",
          slug: `sales-diner-${Date.now()}`,
          ownerId: owner.id,
          ownerName: owner.fullName,
          email: owner.email,
        },
      });
    }

    let branch = await prisma.branch.findFirst({
      where: { restaurantId: restaurant.id, name: "Sales Test Branch" },
    });

    if (!branch) {
      branch = await prisma.branch.create({
        data: {
          name: "Sales Test Branch",
          restaurantId: restaurant.id,
        },
      });
    }

    // Clean up test orders for this test branch
    await prisma.order.deleteMany({
      where: { branchId: branch.id },
    });

    console.log(`✅ Restaurant: ${restaurant.name}`);
    console.log(`✅ Branch: ${branch.name}\n`);

    // 2. Create Paid Bills for Today: CASH ₹500, UPI ₹800, CARD ₹1000
    console.log("Step 2: Creating Paid Bills for Today (CASH ₹500, UPI ₹800, CARD ₹1,000)...");

    const now = new Date();

    // Bill 1: CASH ₹500
    await prisma.order.create({
      data: {
        orderNumber: `POS-${Math.floor(100000 + Math.random() * 900000)}`,
        restaurantId: restaurant.id,
        branchId: branch.id,
        customerName: "Customer 1",
        status: "PAID",
        paymentMethod: "CASH",
        totalAmount: 500.0,
        paidAt: now,
      },
    });

    // Bill 2: UPI ₹800
    await prisma.order.create({
      data: {
        orderNumber: `POS-${Math.floor(100000 + Math.random() * 900000)}`,
        restaurantId: restaurant.id,
        branchId: branch.id,
        customerName: "Customer 2",
        status: "PAID",
        paymentMethod: "UPI",
        totalAmount: 800.0,
        paidAt: now,
      },
    });

    // Bill 3: CARD ₹1000
    await prisma.order.create({
      data: {
        orderNumber: `POS-${Math.floor(100000 + Math.random() * 900000)}`,
        restaurantId: restaurant.id,
        branchId: branch.id,
        customerName: "Customer 3",
        status: "PAID",
        paymentMethod: "CARD",
        totalAmount: 1000.0,
        paidAt: now,
      },
    });

    console.log("✅ 3 Paid Bills Created for Today.\n");

    // 3. Verify Sales Summary Calculation
    console.log("Step 3: Verifying Today's Sales & Payment Summary Calculations...");
    const summary1 = await getTodaySalesSummaryForTest(restaurant.id, branch.id);

    console.log(`✅ TODAY SALES: ₹${summary1.todaySales} (Expected: ₹2300)`);
    console.log(`✅ TODAY BILLS: ${summary1.todayBillsCount} Bills (Expected: 3)`);
    console.log(`✅ CASH: ₹${summary1.cashSales} (Expected: ₹500)`);
    console.log(`✅ UPI: ₹${summary1.upiSales} (Expected: ₹800)`);
    console.log(`✅ CARD: ₹${summary1.cardSales} (Expected: ₹1000)`);
    console.log(`✅ Percentages: UPI ${summary1.upiPercent}%, Cash ${summary1.cashPercent}%, Card ${summary1.cardPercent}%\n`);

    if (
      summary1.todaySales !== 2300 ||
      summary1.todayBillsCount !== 3 ||
      summary1.cashSales !== 500 ||
      summary1.upiSales !== 800 ||
      summary1.cardSales !== 1000
    ) {
      throw new Error("❌ FAIL: Initial sales summary calculation mismatch!");
    }

    // 4. Add another UPI payment ₹200 (Bill 4)
    console.log("Step 4: Adding another UPI payment of ₹200 (Bill 4)...");
    await prisma.order.create({
      data: {
        orderNumber: `POS-${Math.floor(100000 + Math.random() * 900000)}`,
        restaurantId: restaurant.id,
        branchId: branch.id,
        customerName: "Customer 4",
        status: "PAID",
        paymentMethod: "UPI",
        totalAmount: 200.0,
        paidAt: now,
      },
    });

    const summary2 = await getTodaySalesSummaryForTest(restaurant.id, branch.id);

    console.log(`✅ Updated TODAY SALES: ₹${summary2.todaySales} (Expected: ₹2500)`);
    console.log(`✅ Updated TODAY BILLS: ${summary2.todayBillsCount} Bills (Expected: 4)`);
    console.log(`✅ Updated UPI: ₹${summary2.upiSales} (Expected: ₹1000)\n`);

    if (summary2.todaySales !== 2500 || summary2.todayBillsCount !== 4 || summary2.upiSales !== 1000) {
      throw new Error("❌ FAIL: Updated sales summary calculation mismatch!");
    }

    // 5. Date Exclusion Test (Yesterday's Invoice)
    console.log("Step 5: Testing Date Exclusion (Adding Yesterday's Invoice ₹5,000)...");
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    await prisma.order.create({
      data: {
        orderNumber: `POS-YESTERDAY-${Math.floor(1000 + Math.random() * 9000)}`,
        restaurantId: restaurant.id,
        branchId: branch.id,
        customerName: "Yesterday Customer",
        status: "PAID",
        paymentMethod: "UPI",
        totalAmount: 5000.0,
        paidAt: yesterday,
        createdAt: yesterday,
      },
    });

    const summary3 = await getTodaySalesSummaryForTest(restaurant.id, branch.id);

    console.log(`✅ TODAY SALES after yesterday's invoice: ₹${summary3.todaySales} (Expected: STILL ₹2500)`);
    console.log(`✅ TODAY BILLS after yesterday's invoice: ${summary3.todayBillsCount} Bills (Expected: STILL 4)`);

    if (summary3.todaySales !== 2500 || summary3.todayBillsCount !== 4) {
      throw new Error("❌ FAIL: Yesterday's invoice was incorrectly included in Today's sales summary!");
    }

    console.log("✅ Date Exclusion Test Passed: Yesterday's invoice correctly excluded!\n");

    console.log("========================================================");
    console.log("🎉 ALL SALES & PAYMENT SUMMARY TESTS PASSED 100%!");
    console.log("========================================================\n");

    await prisma.$disconnect();
    process.exit(0);
  } catch (err) {
    console.error("\n❌ TEST FAILED WITH ERROR:", err.message || err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

runBillingSalesSummaryTest();
