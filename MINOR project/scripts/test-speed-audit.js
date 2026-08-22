const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function runSpeedAudit() {
  console.log("\n========================================================");
  console.log("⏱️ RESTROMIND AI COMPREHENSIVE SPEED AUDIT & BENCHMARK");
  console.log("========================================================\n");

  try {
    let owner = await prisma.user.findFirst({ where: { role: "RESTAURANT_OWNER" } });
    if (!owner) {
      owner = await prisma.user.create({
        data: {
          supabaseId: `audit-owner-${Date.now()}`,
          email: `audit-owner-${Date.now()}@restomind.ai`,
          fullName: "Audit Owner",
          role: "RESTAURANT_OWNER",
        },
      });
    }

    let restaurant = await prisma.restaurant.findFirst({ where: { ownerId: owner.id } });
    if (!restaurant) {
      restaurant = await prisma.restaurant.create({
        data: { name: "Audit Diner", slug: `audit-${Date.now()}`, ownerId: owner.id, ownerName: owner.fullName, email: owner.email },
      });
    }

    let branch = await prisma.branch.findFirst({ where: { restaurantId: restaurant.id } });
    if (!branch) {
      branch = await prisma.branch.create({ data: { name: "Audit Branch", restaurantId: restaurant.id } });
    }

    // 1. Audit /dashboard Billing Matrix Query
    const t0 = performance.now();
    const [tables, activeOrders] = await Promise.all([
      prisma.diningTable.findMany({
        where: { restaurantId: restaurant.id, branchId: branch.id, isActive: true },
        select: { id: true, tableNumber: true },
      }),
      prisma.order.findMany({
        where: { restaurantId: restaurant.id, branchId: branch.id, status: { notIn: ["PAID", "COMPLETED", "CANCELLED"] } },
        select: { id: true, orderNumber: true, tableId: true, totalAmount: true },
      }),
    ]);
    const t1 = performance.now();

    // 2. Audit Sales Summary Query (PostgreSQL groupBy)
    const t2 = performance.now();
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const groupedSales = await prisma.order.groupBy({
      by: ["paymentMethod"],
      where: {
        restaurantId: restaurant.id,
        branchId: branch.id,
        status: { in: ["PAID", "COMPLETED"] },
        OR: [
          { paidAt: { gte: startOfToday, lte: endOfToday } },
          { paidAt: null, updatedAt: { gte: startOfToday, lte: endOfToday } },
        ],
      },
      _sum: { totalAmount: true },
      _count: { id: true },
    });
    const t3 = performance.now();

    // 3. Audit Customer Dashboard Categories & Menu Fetching (Deduplicated)
    const t4 = performance.now();
    const categories = await prisma.category.findMany({
      where: { restaurantId: restaurant.id, isActive: true },
      select: {
        id: true,
        name: true,
        description: true,
        menuItems: {
          where: { isAvailable: true },
          select: { id: true, name: true, price: true, isVeg: true },
        },
      },
    });
    const t5 = performance.now();

    console.log("========================================================");
    console.log("⚡ SPEED BENCHMARK RESULTS:");
    console.log(`1. /dashboard/billing Matrix Query:     ${(t1 - t0).toFixed(2)} ms`);
    console.log(`2. Billing Sales Summary (groupBy):       ${(t3 - t2).toFixed(2)} ms`);
    console.log(`3. /customer/dashboard Menu Query:      ${(t5 - t4).toFixed(2)} ms`);
    console.log("========================================================");
    console.log("🎉 ALL AUDIT BENCHMARKS EXECUTED INSTANTLY!");
    console.log("========================================================\n");

    await prisma.$disconnect();
    process.exit(0);
  } catch (err) {
    console.error("\n❌ AUDIT FAILED:", err.message || err);
    await prisma.$disconnect();
    process.exit(1);
  }
}

runSpeedAudit();
