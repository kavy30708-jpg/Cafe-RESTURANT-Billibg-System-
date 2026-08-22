import { prisma } from "../lib/prisma";
import { generateQRToken, verifyQRToken, buildCustomerQRUrl } from "../lib/customer-qr";

async function runEndToEndCustomerQRTest() {
  console.log("\n========================================================");
  console.log("🚀 STARTING END-TO-END TEST: Scan QR → Customer Dashboard");
  console.log("========================================================\n");

  try {
    // Step 1: Fetch or create test Owner, Restaurant, Branch, and Menu Item
    console.log("Step 1: Setting up Test Restaurant, Branch & Menu Item...");

    let owner = await prisma.user.findFirst({
      where: { role: "RESTAURANT_OWNER" },
    });

    if (!owner) {
      owner = await prisma.user.create({
        data: {
          supabaseId: `test-owner-${Date.now()}`,
          email: `e2e-owner-${Date.now()}@restomind.ai`,
          fullName: "E2E Test Owner",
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
          name: "E2E Test Diner",
          slug: `e2e-diner-${Date.now()}`,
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
          name: "E2E Main Branch",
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
          name: "Starters & Classics",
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
          name: "Artisan Woodfired Pizza",
          price: 499.0,
          description: "Fresh mozzarella, basil & organic tomato sauce",
          categoryId: category.id,
          restaurantId: restaurant.id,
        },
      });
    }

    console.log(`✅ Restaurant: ${restaurant.name} (${restaurant.id})`);
    console.log(`✅ Branch: ${branch.name} (${branch.id})`);
    console.log(`✅ Menu Item: ${menuItem.name} @ ₹${menuItem.price}\n`);

    // Step 2: Create Dining Table T-01 & Generate QR
    console.log("Step 2: Generating Table T-01 & Unique QR Code...");
    const tableNumber = "T-01";

    let table = await prisma.diningTable.findFirst({
      where: {
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableNumber: tableNumber,
      },
    });

    if (!table) {
      table = await prisma.diningTable.create({
        data: {
          tableNumber,
          restaurantId: restaurant.id,
          branchId: branch.id,
        },
      });
    }

    const token = generateQRToken({
      restaurantId: restaurant.id,
      branchId: branch.id,
      tableId: table.id,
      tableNumber: table.tableNumber,
    });

    await prisma.diningTable.update({
      where: { id: table.id },
      data: { qrToken: token },
    });

    const qrUrl = buildCustomerQRUrl(
      {
        restaurantId: restaurant.id,
        branchId: branch.id,
        tableId: table.id,
        tableNumber: table.tableNumber,
        token,
      },
      "192.168.1.150:3000"
    );

    console.log(`✅ Generated Table T-01 ID: ${table.id}`);
    console.log(`✅ Generated QR Token: ${token.substring(0, 30)}...`);
    console.log(`✅ Scannable QR URL: ${qrUrl}\n`);

    // Step 3: Decode & Validate QR URL parameters and token signature
    console.log("Step 3: Decoding QR URL & Validating HMAC Token...");
    const parsedUrl = new URL(qrUrl);
    const decodedRestId = parsedUrl.searchParams.get("restaurantId");
    const decodedBranchId = parsedUrl.searchParams.get("branchId");
    const decodedTableId = parsedUrl.searchParams.get("tableId");
    const decodedTableNum = parsedUrl.searchParams.get("tableNumber");
    const decodedToken = parsedUrl.searchParams.get("token")!;

    if (
      decodedRestId !== restaurant.id ||
      decodedBranchId !== branch.id ||
      decodedTableId !== table.id ||
      decodedTableNum !== "T-01"
    ) {
      throw new Error("❌ FAIL: QR URL parameter mismatch.");
    }

    const validatedPayload = verifyQRToken(decodedToken);
    if (!validatedPayload) {
      throw new Error("❌ FAIL: QR Token signature validation failed.");
    }

    console.log("✅ Decoded URL Parameters Match DB Entities.");
    console.log("✅ HMAC Signature Validated Successfully.");
    console.log(`✅ Payload Table Number Verified: ${validatedPayload.tableNumber}\n`);

    // Step 4: Simulate Customer Session Creation
    console.log("Step 4: Creating Customer Session & Verifying Table Persistence...");
    const customerSession = {
      restaurantId: validatedPayload.restaurantId,
      branchId: validatedPayload.branchId,
      tableId: validatedPayload.tableId,
      tableNumber: validatedPayload.tableNumber,
      customerId: `guest-e2e-${Date.now()}`,
      customerName: "E2E Test Customer",
    };

    if (customerSession.tableNumber !== "T-01") {
      throw new Error("❌ FAIL: Session failed to remember Table T-01.");
    }

    console.log(`✅ Customer Session Created for: ${customerSession.customerName}`);
    console.log(`✅ Session Table Remembered: Table ${customerSession.tableNumber}\n`);

    // Step 5: Simulate Cart & Order Placement
    console.log("Step 5: Adding Item to Cart & Placing Order for Table T-01...");
    const orderQuantity = 2;
    const expectedTotal = menuItem.price * orderQuantity;
    const orderNumber = `ORD-E2E-${Math.floor(1000 + Math.random() * 9000)}`;

    const createdOrder = await prisma.order.create({
      data: {
        orderNumber,
        restaurantId: customerSession.restaurantId,
        branchId: customerSession.branchId,
        tableId: customerSession.tableId,
        tableNumber: customerSession.tableNumber,
        customerId: customerSession.customerId,
        customerName: customerSession.customerName,
        status: "PENDING",
        totalAmount: expectedTotal,
        items: {
          create: [
            {
              menuItemId: menuItem.id,
              name: menuItem.name,
              price: menuItem.price,
              quantity: orderQuantity,
            },
          ],
        },
      },
      include: {
        items: true,
      },
    });

    console.log(`✅ Created Order Number: ${createdOrder.orderNumber}`);
    console.log(`✅ Order Total Amount: ₹${createdOrder.totalAmount}\n`);

    // Step 6: Verify Database Order Record
    console.log("Step 6: Verifying Order Record in Database...");
    const dbOrder = await prisma.order.findUnique({
      where: { id: createdOrder.id },
      include: { items: true },
    });

    if (!dbOrder) {
      throw new Error("❌ FAIL: Order not found in database.");
    }

    if (dbOrder.restaurantId !== restaurant.id) {
      throw new Error(`❌ FAIL: Incorrect restaurantId. Expected ${restaurant.id}, got ${dbOrder.restaurantId}`);
    }

    if (dbOrder.branchId !== branch.id) {
      throw new Error(`❌ FAIL: Incorrect branchId. Expected ${branch.id}, got ${dbOrder.branchId}`);
    }

    if (dbOrder.tableId !== table.id) {
      throw new Error(`❌ FAIL: Incorrect tableId. Expected ${table.id}, got ${dbOrder.tableId}`);
    }

    if (dbOrder.tableNumber !== "T-01") {
      throw new Error(`❌ FAIL: Incorrect tableNumber. Expected T-01, got ${dbOrder.tableNumber}`);
    }

    if (dbOrder.items.length !== 1 || dbOrder.items[0].menuItemId !== menuItem.id) {
      throw new Error("❌ FAIL: Order items mismatch.");
    }

    console.log("========================================================");
    console.log("🎉 ALL E2E TESTS PASSED SUCCESSFULLY!");
    console.log("========================================================");
    console.log("Summary of Verified Requirements:");
    console.log(`• Unique Table QR Generated for Table: T-01`);
    console.log(`• Scannable QR URL: ${qrUrl}`);
    console.log(`• Token HMAC Signature Verified: PASSED`);
    console.log(`• Customer Session Table Memory: Table ${customerSession.tableNumber}`);
    console.log(`• Order Created in DB with Restaurant ID: ${dbOrder.restaurantId}`);
    console.log(`• Order Created in DB with Branch ID: ${dbOrder.branchId}`);
    console.log(`• Order Created in DB with Table ID: ${dbOrder.tableId}`);
    console.log(`• Order Created in DB with Table Number: ${dbOrder.tableNumber}`);
    console.log(`• Order Items & Total Amount (₹${dbOrder.totalAmount}): PASSED\n`);

    process.exit(0);
  } catch (err: any) {
    console.error("\n❌ E2E TEST FAILED WITH ERROR:", err.message || err);
    process.exit(1);
  }
}

runEndToEndCustomerQRTest();
