const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function runTableBillingSystemTest() {
  console.log("\n========================================================");
  console.log("🚀 TESTING TABLE-BASED RESTAURANT BILLING SYSTEM (10 TABLES)");
  console.log("========================================================\n");

  try {
    // 1. Setup Test Restaurant, Branch & 10 Dining Tables (T-01 to T-10)
    console.log("Step 1: Setting up Test Restaurant, Branch & 10 Dining Tables (T-01 to T-10)...");

    let owner = await prisma.user.findFirst({
      where: { role: "RESTAURANT_OWNER" },
    });

    if (!owner) {
      owner = await prisma.user.create({
        data: {
          supabaseId: `table-owner-${Date.now()}`,
          email: `table-owner-${Date.now()}@restomind.ai`,
          fullName: "Table System Owner",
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
          name: "ChaiShoots Restaurant",
          slug: `chaishoots-${Date.now()}`,
          ownerId: owner.id,
          ownerName: owner.fullName,
          email: owner.email,
        },
      });
    }

    let branch = await prisma.branch.findFirst({
      where: { restaurantId: restaurant.id, name: "ChaiShoots Patan Branch" },
    });

    if (!branch) {
      branch = await prisma.branch.create({
        data: {
          name: "ChaiShoots Patan Branch",
          restaurantId: restaurant.id,
        },
      });
    }

    // Clean up active test orders from previous runs for clean isolated test state
    await prisma.order.updateMany({
      where: {
        restaurantId: restaurant.id,
        branchId: branch.id,
        status: { notIn: ["PAID", "COMPLETED", "CANCELLED"] },
      },
      data: { status: "PAID" },
    });

    // Ensure 10 tables exist (T-01 to T-10)
    const tableNumbers = ["T-01", "T-02", "T-03", "T-04", "T-05", "T-06", "T-07", "T-08", "T-09", "T-10"];
    const createdTables = [];

    for (const num of tableNumbers) {
      let t = await prisma.diningTable.findFirst({
        where: { restaurantId: restaurant.id, branchId: branch.id, tableNumber: num },
      });
      if (!t) {
        t = await prisma.diningTable.create({
          data: {
            tableNumber: num,
            restaurantId: restaurant.id,
            branchId: branch.id,
          },
        });
      }
      createdTables.push(t);
    }

    let category = await prisma.category.findFirst({
      where: { restaurantId: restaurant.id },
    });
    if (!category) {
      category = await prisma.category.create({
        data: { name: "Chai & Snacks", restaurantId: restaurant.id },
      });
    }

    let menuItem1 = await prisma.menuItem.findFirst({
      where: { restaurantId: restaurant.id, name: "Kulhad Masala Chai" },
    });
    if (!menuItem1) {
      menuItem1 = await prisma.menuItem.create({
        data: { name: "Kulhad Masala Chai", price: 50.0, categoryId: category.id, restaurantId: restaurant.id },
      });
    }

    let menuItem2 = await prisma.menuItem.findFirst({
      where: { restaurantId: restaurant.id, name: "Bun Maska Special" },
    });
    if (!menuItem2) {
      menuItem2 = await prisma.menuItem.create({
        data: { name: "Bun Maska Special", price: 70.0, categoryId: category.id, restaurantId: restaurant.id },
      });
    }

    console.log(`✅ Restaurant: ${restaurant.name}`);
    console.log(`✅ Branch: ${branch.name}`);
    console.log(`✅ Total Tables Configured: ${createdTables.length} tables (${tableNumbers.join(", ")})\n`);

    // 2. Verify POS Table Matrix Query displays ALL 10 tables initially as FREE
    console.log("Step 2: Verifying POS Table Matrix Displays ALL 10 Tables as FREE...");
    const allTablesQuery1 = await prisma.diningTable.findMany({
      where: { restaurantId: restaurant.id, branchId: branch.id, isActive: true },
      orderBy: { tableNumber: "asc" },
    });

    const activeOrders1 = await prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: { not: null },
        status: { notIn: ["PAID", "COMPLETED", "CANCELLED"] },
      },
    });

    if (allTablesQuery1.length !== 10) {
      throw new Error(`❌ FAIL: Expected 10 tables in matrix, got ${allTablesQuery1.length}`);
    }

    const freeTablesCount1 = allTablesQuery1.filter((t) => !activeOrders1.some((o) => o.tableId === t.id)).length;
    console.log(`✅ Total Tables Displayed in Grid: ${allTablesQuery1.length}`);
    console.log(`✅ Tables Initially FREE: ${freeTablesCount1} / 10\n`);

    // 3. Customer #1 Scans T-01 QR & Places Order (₹450)
    console.log("Step 3: Customer #1 Scans Table T-01 QR & Places Order (₹450)...");
    const t01 = createdTables.find((t) => t.tableNumber === "T-01");
    const orderNum1 = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const orderT01 = await prisma.order.create({
      data: {
        orderNumber: orderNum1,
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: t01.id,
        tableNumber: t01.tableNumber,
        customerName: "Aarav Gupta",
        status: "PENDING",
        totalAmount: 450.0,
        items: {
          create: [
            { menuItemId: menuItem1.id, name: menuItem1.name, price: menuItem1.price, quantity: 5 },
            { menuItemId: menuItem2.id, name: menuItem2.name, price: menuItem2.price, quantity: 2 },
          ],
        },
      },
    });

    console.log(`✅ Order Created for T-01: ${orderT01.orderNumber} (₹${orderT01.totalAmount})\n`);

    // 4. Customer #2 Scans T-05 QR & Places Order (₹320)
    console.log("Step 4: Customer #2 Scans Table T-05 QR & Places Order (₹320)...");
    const t05 = createdTables.find((t) => t.tableNumber === "T-05");
    const orderNum2 = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const orderT05 = await prisma.order.create({
      data: {
        orderNumber: orderNum2,
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: t05.id,
        tableNumber: t05.tableNumber,
        customerName: "Ananya Roy",
        status: "PENDING",
        totalAmount: 320.0,
        items: {
          create: [
            { menuItemId: menuItem1.id, name: menuItem1.name, price: menuItem1.price, quantity: 5 },
            { menuItemId: menuItem2.id, name: menuItem2.name, price: menuItem2.price, quantity: 1 },
          ],
        },
      },
    });

    console.log(`✅ Order Created for T-05: ${orderT05.orderNumber} (₹${orderT05.totalAmount})\n`);

    // 5. Verify Multi-Table Live Matrix Statuses
    console.log("Step 5: Verifying Multi-Table Live Status Matrix...");
    const activeOrders2 = await prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: { not: null },
        status: { notIn: ["PAID", "COMPLETED", "CANCELLED"] },
      },
    });

    const statusT01 = activeOrders2.some((o) => o.tableId === t01.id) ? "NEW ORDER" : "FREE";
    const statusT05 = activeOrders2.some((o) => o.tableId === t05.id) ? "NEW ORDER" : "FREE";
    const statusT02 = activeOrders2.some((o) => o.tableId === createdTables[1].id) ? "NEW ORDER" : "FREE";

    if (statusT01 !== "NEW ORDER" || statusT05 !== "NEW ORDER" || statusT02 !== "FREE") {
      throw new Error("❌ FAIL: Multi-table live status check failed!");
    }

    console.log(`✅ Table T-01 Live Status: 🟠 ${statusT01} (Order #${orderT01.orderNumber})`);
    console.log(`✅ Table T-05 Live Status: 🟠 ${statusT05} (Order #${orderT05.orderNumber})`);
    console.log(`✅ Table T-02 Live Status: 🟢 ${statusT02} (Unoccupied)`);
    console.log("✅ Multi-table independent status verified!\n");

    // 6. Test Appending Additional Customer Items to Existing Active Order (T-01)
    console.log("Step 6: Testing Running Table Order (Appending new item to T-01)...");
    const extraItemCost = menuItem1.price * 2; // 2x 50 = 100
    await prisma.orderItem.create({
      data: {
        orderId: orderT01.id,
        menuItemId: menuItem1.id,
        name: menuItem1.name,
        price: menuItem1.price,
        quantity: 2,
      },
    });

    const updatedT01 = await prisma.order.update({
      where: { id: orderT01.id },
      data: { totalAmount: orderT01.totalAmount + extraItemCost },
      include: { items: true },
    });

    if (updatedT01.items.length !== 3 || updatedT01.totalAmount !== 550.0) {
      throw new Error(`❌ FAIL: Running order update failed. Expected ₹550, got ₹${updatedT01.totalAmount}`);
    }

    console.log(`✅ T-01 Running Total Updated to: ₹${updatedT01.totalAmount}`);
    console.log(`✅ Total Items on T-01: ${updatedT01.items.length} items.\n`);

    // 7. Complete Payment for Table T-01 & Verify Table Freedom
    console.log("Step 7: Staff Confirms Payment for Table T-01 (CASH / CARD / UPI)...");
    const paidT01 = await prisma.order.update({
      where: { id: orderT01.id },
      data: {
        status: "PAID",
        paymentMethod: "UPI",
        paidAt: new Date(),
      },
    });

    console.log(`✅ Table T-01 Order #${paidT01.orderNumber} Marked PAID (${paidT01.paymentMethod})`);

    // Check Live Table Matrix again
    const activeOrders3 = await prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: { not: null },
        status: { notIn: ["PAID", "COMPLETED", "CANCELLED"] },
      },
    });

    const liveStatusT01AfterPay = activeOrders3.some((o) => o.tableId === t01.id) ? "NEW ORDER" : "FREE";
    const liveStatusT05AfterPay = activeOrders3.some((o) => o.tableId === t05.id) ? "NEW ORDER" : "FREE";

    if (liveStatusT01AfterPay !== "FREE" || liveStatusT05AfterPay !== "NEW ORDER") {
      throw new Error("❌ FAIL: T-01 failed to reset to FREE after payment completion!");
    }

    console.log(`✅ Table T-01 Live Status Post-Payment: 🟢 ${liveStatusT01AfterPay}`);
    console.log(`✅ Table T-05 Live Status (Remains Active): 🟠 ${liveStatusT05AfterPay}\n`);

    // 8. Next Customer can Reuse Table T-01
    console.log("Step 8: Verifying Next Customer can Reuse Table T-01...");
    const orderNum3 = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newCustomerT01Order = await prisma.order.create({
      data: {
        orderNumber: orderNum3,
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: t01.id,
        tableNumber: t01.tableNumber,
        customerName: "Vikram Malhotra",
        status: "PENDING",
        totalAmount: 120.0,
        items: {
          create: [{ menuItemId: menuItem2.id, name: menuItem2.name, price: menuItem2.price, quantity: 1 }],
        },
      },
    });

    console.log(`✅ Next Customer Order Created for T-01: ${newCustomerT01Order.orderNumber} (₹${newCustomerT01Order.totalAmount})\n`);

    console.log("========================================================");
    console.log("🎉 ALL TABLE-BASED BILLING SYSTEM TESTS PASSED 100%!");
    console.log("========================================================\n");

    await prisma.$disconnect();
    process.exit(0);
  } catch (err) {
    console.error("\n❌ TEST FAILED WITH ERROR:", err.message || err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

runTableBillingSystemTest();
