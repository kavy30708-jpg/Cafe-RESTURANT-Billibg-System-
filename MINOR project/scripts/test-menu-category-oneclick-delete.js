const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function runMenuCategoryDeleteTest() {
  console.log("\n========================================================");
  console.log("🗑️ TESTING ONE-CLICK MENU & CATEGORY DELETE ENGINE");
  console.log("========================================================\n");

  try {
    // 1. Setup Test Restaurant A and Restaurant B for Strict Scoping Check
    console.log("Step 1: Setting up Test Restaurants A & B for Isolation Check...");

    let owner = await prisma.user.findFirst({ where: { role: "RESTAURANT_OWNER" } });
    if (!owner) {
      owner = await prisma.user.create({
        data: {
          supabaseId: `delete-owner-${Date.now()}`,
          email: `delete-owner-${Date.now()}@restomind.ai`,
          fullName: "Delete Test Owner",
          role: "RESTAURANT_OWNER",
        },
      });
    }

    const restA = await prisma.restaurant.create({
      data: {
        name: "Delete Test Resto A",
        slug: `delete-resto-a-${Date.now()}`,
        ownerId: owner.id,
        ownerName: owner.fullName,
        email: owner.email,
      },
    });

    const restB = await prisma.restaurant.create({
      data: {
        name: "Delete Test Resto B (Isolated)",
        slug: `delete-resto-b-${Date.now()}`,
        ownerId: owner.id,
        ownerName: owner.fullName,
        email: owner.email,
      },
    });

    // Create Categories for Resto A & Resto B
    const catA1 = await prisma.category.create({ data: { name: "Starters A", restaurantId: restA.id } });
    const catA2 = await prisma.category.create({ data: { name: "Drinks A", restaurantId: restA.id } });
    const catB1 = await prisma.category.create({ data: { name: "Starters B", restaurantId: restB.id } });

    // Create Menu Items for Resto A & Resto B
    const itemA1 = await prisma.menuItem.create({
      data: { name: "Paneer Tikka A1", price: 220, categoryId: catA1.id, restaurantId: restA.id },
    });
    const itemA2 = await prisma.menuItem.create({
      data: { name: "Mango Lassi A2", price: 120, categoryId: catA2.id, restaurantId: restA.id },
    });
    const itemB1 = await prisma.menuItem.create({
      data: { name: "Chicken Tikka B1", price: 290, categoryId: catB1.id, restaurantId: restB.id },
    });

    console.log(`✅ Created Resto A items: "${itemA1.name}", "${itemA2.name}"`);
    console.log(`✅ Created Resto B item: "${itemB1.name}" (Isolated)\n`);

    // 2. Test One-Click Menu Item Delete
    console.log("Step 2: Testing One-Click Single Menu Item Delete...");
    await prisma.menuItem.delete({ where: { id: itemA1.id } });

    const checkA1 = await prisma.menuItem.findUnique({ where: { id: itemA1.id } });
    const checkB1 = await prisma.menuItem.findUnique({ where: { id: itemB1.id } });

    if (checkA1 !== null) throw new Error("❌ FAIL: Item A1 was not deleted!");
    if (checkB1 === null) throw new Error("❌ FAIL: Isolated Item B1 was incorrectly affected!");

    console.log(`✅ Single item "${itemA1.name}" deleted instantly! Resto B item remains safe.\n`);

    // 3. Test Delete All Menu Items (Restaurant A scope)
    console.log("Step 3: Testing Delete All Menu Items for Resto A...");
    await prisma.menuItem.deleteMany({ where: { restaurantId: restA.id } });

    const countA = await prisma.menuItem.count({ where: { restaurantId: restA.id } });
    const countB = await prisma.menuItem.count({ where: { restaurantId: restB.id } });

    if (countA !== 0) throw new Error("❌ FAIL: Resto A menu items remain!");
    if (countB !== 1) throw new Error("❌ FAIL: Resto B menu items were accidentally deleted!");

    console.log(`✅ All Resto A menu items deleted! Resto B menu items count = ${countB} (Isolated & Safe).\n`);

    // 4. Test One-Click Category Delete (Cascades safely)
    console.log("Step 4: Testing One-Click Category Delete...");
    await prisma.category.delete({ where: { id: catA1.id } });

    const checkCatA1 = await prisma.category.findUnique({ where: { id: catA1.id } });
    if (checkCatA1 !== null) throw new Error("❌ FAIL: Category A1 was not deleted!");

    console.log(`✅ Category "${catA1.name}" deleted cleanly!\n`);

    // 5. Test Delete All Categories (Restaurant A scope)
    console.log("Step 5: Testing Delete All Categories for Resto A...");
    await prisma.category.deleteMany({ where: { restaurantId: restA.id } });

    const catCountA = await prisma.category.count({ where: { restaurantId: restA.id } });
    const catCountB = await prisma.category.count({ where: { restaurantId: restB.id } });

    if (catCountA !== 0) throw new Error("❌ FAIL: Resto A categories remain!");
    if (catCountB !== 1) throw new Error("❌ FAIL: Resto B categories were affected!");

    console.log(`✅ All Resto A categories deleted! Resto B categories count = ${catCountB} (Isolated & Safe).\n`);

    // Clean up test restaurants
    await prisma.restaurant.deleteMany({ where: { id: { in: [restA.id, restB.id] } } });

    console.log("========================================================");
    console.log("🎉 ALL MENU & CATEGORY ONE-CLICK DELETE TESTS PASSED 100%!");
    console.log("========================================================\n");

    await prisma.$disconnect();
    process.exit(0);
  } catch (err) {
    console.error("\n❌ TEST FAILED:", err.message || err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

runMenuCategoryDeleteTest();
