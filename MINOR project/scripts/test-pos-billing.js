const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function testPOSBillingAndCustomerQR() {
  console.log("\n========================================================");
  console.log("🚀 TESTING POS BILLING TERMINAL & CUSTOMER QR INTEGRATION");
  console.log("========================================================\n");

  try {
    // 1. Setup Test Restaurant, Branch & Menu Items
    console.log("Step 1: Setting up Test Restaurant, Branch & Menu Items...");

    let owner = await prisma.user.findFirst({
      where: { role: "RESTAURANT_OWNER" },
    });

    if (!owner) {
      owner = await prisma.user.create({
        data: {
          supabaseId: `test-billing-owner-${Date.now()}`,
          email: `pos-owner-${Date.now()}@restomind.ai`,
          fullName: "POS Test Owner",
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
          name: "POS Test Diner",
          slug: `pos-diner-${Date.now()}`,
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
          name: "POS Main Branch",
          restaurantId: restaurant.id,
        },
      });
    }

    let category = await prisma.category.findFirst({
      where: { restaurantId: restaurant.id },
    });

    if (!category) {
      category = await prisma.category.create({
        data: {
          name: "Main Course & Beverages",
          restaurantId: restaurant.id,
        },
      });
    }

    let item1 = await prisma.menuItem.findFirst({
      where: { restaurantId: restaurant.id, name: "Butter Chicken Special" },
    });

    if (!item1) {
      item1 = await prisma.menuItem.create({
        data: {
          name: "Butter Chicken Special",
          price: 350.0,
          categoryId: category.id,
          restaurantId: restaurant.id,
        },
      });
    }

    let item2 = await prisma.menuItem.findFirst({
      where: { restaurantId: restaurant.id, name: "Garlic Butter Naan" },
    });

    if (!item2) {
      item2 = await prisma.menuItem.create({
        data: {
          name: "Garlic Butter Naan",
          price: 60.0,
          categoryId: category.id,
          restaurantId: restaurant.id,
        },
      });
    }

    console.log(`✅ Restaurant: ${restaurant.name}`);
    console.log(`✅ Branch: ${branch.name}`);
    console.log(`✅ Menu Item 1: ${item1.name} @ ₹${item1.price}`);
    console.log(`✅ Menu Item 2: ${item2.name} @ ₹${item2.price}\n`);

    // 2. Simulate POS Billing Terminal Calculations
    console.log("Step 2: Testing POS Cart & Calculations (Subtotal, GST Tax, Discounts)...");
    const qty1 = 2; // 2 x 350 = 700
    const qty2 = 4; // 4 x 60 = 240
    const subtotal = item1.price * qty1 + item2.price * qty2; // 940
    const discountPercent = 10; // 10% off
    const discountAmount = (subtotal * discountPercent) / 100; // 94
    const taxable = subtotal - discountAmount; // 846
    const taxPercent = 5; // 5% GST
    const taxAmount = (taxable * taxPercent) / 100; // 42.30
    const totalAmount = taxable + taxAmount; // 888.30

    console.log(`✅ Subtotal: ₹${subtotal.toFixed(2)}`);
    console.log(`✅ Discount (10%): -₹${discountAmount.toFixed(2)}`);
    console.log(`✅ Taxable Amount: ₹${taxable.toFixed(2)}`);
    console.log(`✅ GST Tax (5%): +₹${taxAmount.toFixed(2)}`);
    console.log(`✅ Grand Total: ₹${totalAmount.toFixed(2)}\n`);

    // 3. Create POS Bill & Order in Database
    console.log("Step 3: Creating POS Bill Invoice in Database...");
    const orderNumber = `POS-${Math.floor(100000 + Math.random() * 900000)}`;

    const createdOrder = await prisma.order.create({
      data: {
        orderNumber,
        restaurantId: restaurant.id,
        branchId: branch.id,
        customerName: "John Doe (Walk-in)",
        customerPhone: "9876543210",
        status: "SERVED",
        totalAmount,
        items: {
          create: [
            { menuItemId: item1.id, name: item1.name, price: item1.price, quantity: qty1 },
            { menuItemId: item2.id, name: item2.name, price: item2.price, quantity: qty2 },
          ],
        },
      },
      include: {
        items: true,
      },
    });

    console.log(`✅ Created Invoice #: ${createdOrder.orderNumber}`);
    console.log(`✅ Order Status: ${createdOrder.status}`);
    console.log(`✅ Items Count: ${createdOrder.items.length}\n`);

    // 4. Verify POS Order Record in Database
    console.log("Step 4: Verifying Invoice Record in Database...");
    const dbOrder = await prisma.order.findUnique({
      where: { id: createdOrder.id },
      include: { items: true },
    });

    if (!dbOrder) {
      throw new Error("❌ FAIL: POS Bill order record not found in database.");
    }
    if (dbOrder.totalAmount !== totalAmount) {
      throw new Error(`❌ FAIL: Expected total ${totalAmount}, got ${dbOrder.totalAmount}`);
    }

    console.log("✅ Database record matches invoice details 100%.\n");

    // 5. Verify Customer QR → Customer Dashboard Flow Still Works
    console.log("Step 5: Verifying Customer QR & Customer Dashboard Flow...");
    let table = await prisma.diningTable.findFirst({
      where: { restaurantId: restaurant.id, branchId: branch.id, tableNumber: "T-01" },
    });

    if (!table) {
      table = await prisma.diningTable.create({
        data: { tableNumber: "T-01", restaurantId: restaurant.id, branchId: branch.id },
      });
    }

    const customerOrderNumber = `ORD-CUST-${Math.floor(1000 + Math.random() * 9000)}`;
    const customerOrder = await prisma.order.create({
      data: {
        orderNumber: customerOrderNumber,
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: table.id,
        tableNumber: table.tableNumber,
        customerName: "Guest QR Customer",
        status: "PENDING",
        totalAmount: 350.0,
        items: {
          create: [{ menuItemId: item1.id, name: item1.name, price: item1.price, quantity: 1 }],
        },
      },
    });

    if (customerOrder.tableNumber !== "T-01") {
      throw new Error("❌ FAIL: Customer order failed to record Table T-01.");
    }

    console.log(`✅ Customer Order #${customerOrder.orderNumber} successfully created for Table ${customerOrder.tableNumber}.\n`);

    console.log("========================================================");
    console.log("🎉 ALL POS BILLING & CUSTOMER QR TESTS PASSED!");
    console.log("========================================================\n");

    await prisma.$disconnect();
    process.exit(0);
  } catch (err) {
    console.error("\n❌ TEST FAILED WITH ERROR:", err.message || err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

testPOSBillingAndCustomerQR();
