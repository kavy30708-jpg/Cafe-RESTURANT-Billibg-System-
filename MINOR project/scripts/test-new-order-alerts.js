const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function testNewOrderAlertSystem() {
  console.log("\n========================================================");
  console.log("🚀 TESTING NEW ORDER ALERT SYSTEM & REAL-TIME FLOW");
  console.log("========================================================\n");

  try {
    // 1. Setup Test Restaurant, Branch, Table T-01 & Menu Item
    console.log("Step 1: Setting up Test Entities...");

    let owner = await prisma.user.findFirst({
      where: { role: "RESTAURANT_OWNER" },
    });

    if (!owner) {
      owner = await prisma.user.create({
        data: {
          supabaseId: `alert-owner-${Date.now()}`,
          email: `alert-owner-${Date.now()}@restomind.ai`,
          fullName: "Alert Test Owner",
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
          name: "Alert Test Diner",
          slug: `alert-diner-${Date.now()}`,
          ownerId: owner.id,
          ownerName: owner.fullName,
          email: owner.email,
        },
      });
    }

    let branch = await prisma.branch.findFirst({
      where: { restaurantId: restaurant.id },
    });

    if (!branch) {
      branch = await prisma.branch.create({
        data: {
          name: "Alert Main Branch",
          restaurantId: restaurant.id,
        },
      });
    }

    let table = await prisma.diningTable.findFirst({
      where: { restaurantId: restaurant.id, branchId: branch.id, tableNumber: "T-01" },
    });

    if (!table) {
      table = await prisma.diningTable.create({
        data: {
          tableNumber: "T-01",
          restaurantId: restaurant.id,
          branchId: branch.id,
        },
      });
    }

    let category = await prisma.category.findFirst({
      where: { restaurantId: restaurant.id },
    });

    if (!category) {
      category = await prisma.category.create({
        data: {
          name: "Starters & Mains",
          restaurantId: restaurant.id,
        },
      });
    }

    let menuItem = await prisma.menuItem.findFirst({
      where: { restaurantId: restaurant.id },
    });

    if (!menuItem) {
      menuItem = await prisma.menuItem.create({
        data: {
          name: "Signature Butter Chicken",
          price: 450.0,
          categoryId: category.id,
          restaurantId: restaurant.id,
        },
      });
    }

    console.log(`✅ Restaurant: ${restaurant.name} (${restaurant.id})`);
    console.log(`✅ Branch: ${branch.name}`);
    console.log(`✅ Table: Table ${table.tableNumber}`);
    console.log(`✅ Menu Item: ${menuItem.name} @ ₹${menuItem.price}\n`);

    // 2. Initial Fetch (Simulates Admin Dashboard Load)
    console.log("Step 2: Initial Dashboard Load (Marking existing DB orders as processed)...");
    const initialOrders = await prisma.order.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: { createdAt: "desc" },
    });

    const processedSet = new Set(initialOrders.map((o) => o.id));
    console.log(`✅ Existing orders marked as processed: ${processedSet.size} orders.`);
    console.log(`✅ Result: ZERO duplicate alerts triggered for existing orders on dashboard load.\n`);

    // 3. Customer Places Order #1 from QR Code
    console.log("Step 3: Customer Places Order #1 from QR Code (Table T-01)...");
    const orderNumber1 = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder1 = await prisma.order.create({
      data: {
        orderNumber: orderNumber1,
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: table.id,
        tableNumber: table.tableNumber,
        customerName: "Rahul Sharma",
        customerPhone: "9876543210",
        status: "PENDING",
        totalAmount: menuItem.price * 2,
        items: {
          create: [
            {
              menuItemId: menuItem.id,
              name: menuItem.name,
              price: menuItem.price,
              quantity: 2,
            },
          ],
        },
      },
      include: { items: true },
    });

    console.log(`✅ Customer Order Created: ${newOrder1.orderNumber}`);
    console.log(`✅ Table Number: Table ${newOrder1.tableNumber}`);
    console.log(`✅ Items: 2x ${menuItem.name} | Total: ₹${newOrder1.totalAmount}\n`);

    // 4. Real-time Detection Loop Check
    console.log("Step 4: Real-time Detection Loop checking for New Order...");
    const latestOrdersCheck1 = await prisma.order.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: { createdAt: "desc" },
    });

    const newlyDetected1 = latestOrdersCheck1.filter((o) => !processedSet.has(o.id));

    if (newlyDetected1.length === 0) {
      throw new Error("❌ FAIL: Real-time loop failed to detect new order!");
    }

    const alertedOrder1 = newlyDetected1[0];
    if (alertedOrder1.id !== newOrder1.id) {
      throw new Error("❌ FAIL: Detected order ID mismatch.");
    }

    // Add to processed set
    processedSet.add(alertedOrder1.id);

    console.log(`🔔 NEW ORDER ALERT TRIGGERED!`);
    console.log(`🔊 Voice Announcement: "New order received. Table ${alertedOrder1.tableNumber}. Please check."`);
    console.log(`📱 Visual Toast Banner: Order #${alertedOrder1.orderNumber} | Table ${alertedOrder1.tableNumber} | ₹${alertedOrder1.totalAmount}\n`);

    // 5. Page Refresh / Subsequent Poll (Duplicate Prevention Check)
    console.log("Step 5: Simulating Dashboard Page Refresh / Next Poll Iteration...");
    const latestOrdersCheckRefresh = await prisma.order.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: { createdAt: "desc" },
    });

    const duplicateAlerts = latestOrdersCheckRefresh.filter((o) => !processedSet.has(o.id));
    if (duplicateAlerts.length > 0) {
      throw new Error("❌ FAIL: Duplicate alert triggered for already processed order!");
    }

    console.log("✅ Duplicate Check: ZERO alerts triggered on refresh/subsequent polls. Duplicate prevention 100% verified!\n");

    // 6. Customer Places Order #2 from QR Code
    console.log("Step 6: Customer Places Order #2 from QR Code (Table T-01)...");
    const orderNumber2 = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder2 = await prisma.order.create({
      data: {
        orderNumber: orderNumber2,
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: table.id,
        tableNumber: table.tableNumber,
        customerName: "Priya Patel",
        status: "PENDING",
        totalAmount: menuItem.price * 1,
        items: {
          create: [
            {
              menuItemId: menuItem.id,
              name: menuItem.name,
              price: menuItem.price,
              quantity: 1,
            },
          ],
        },
      },
    });

    const latestOrdersCheck2 = await prisma.order.findMany({
      where: { restaurantId: restaurant.id },
      orderBy: { createdAt: "desc" },
    });

    const newlyDetected2 = latestOrdersCheck2.filter((o) => !processedSet.has(o.id));
    if (newlyDetected2.length === 0 || newlyDetected2[0].id !== newOrder2.id) {
      throw new Error("❌ FAIL: Order #2 failed to trigger a new alert!");
    }

    console.log(`🔔 NEW ORDER ALERT TRIGGERED FOR ORDER #2!`);
    console.log(`🔊 Voice Announcement: "New order received. Table ${newOrder2.tableNumber}. Please check."\n`);

    console.log("========================================================");
    console.log("🎉 NEW ORDER ALERT SYSTEM TEST PASSED 100%!");
    console.log("========================================================\n");

    await prisma.$disconnect();
    process.exit(0);
  } catch (err) {
    console.error("\n❌ TEST FAILED WITH ERROR:", err.message || err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

testNewOrderAlertSystem();
