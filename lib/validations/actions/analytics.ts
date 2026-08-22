"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { OrderStatus, PaymentStatus, InventoryStatus } from "@prisma/client";

export async function getDashboardAnalytics(passedRestaurant?: any) {
  try {
    const restaurant = passedRestaurant || (await getActiveRestaurant());
    if (!restaurant) {
      return {
        metrics: {
          totalCategories: 0,
          totalMenuItems: 0,
          availableItems: 0,
          outOfStockItems: 0,
          featuredItems: 0,
          totalBranches: 0,
          activeBranches: 0,
          totalCustomers: 0,
          inventoryCount: 0,
          todaysOrders: 0,
          totalRevenue: 0,
          pendingOrders: 0,
          totalReservations: 0,
          lowStockAlert: 0,
        },
        categoryData: [],
        priceData: [],
        recentLogs: [],
        topSellingFood: [],
      };
    }

    const restaurantId = restaurant.id;

    // Fetch metric counts concurrently
    const [
      totalCategories,
      totalMenuItems,
      availableItems,
      outOfStockItems,
      featuredItems,
      totalBranches,
      activeBranches,
      totalCustomers,
      inventoryCount,
      todaysOrders,
      paidRevenueResult,
      pendingOrders,
      totalReservations,
      lowStockAlert,
      categoriesWithCounts,
      menuItemPrices,
      recentLogs,
      orderItems,
    ] = await Promise.all([
      prisma.category.count({ where: { restaurantId } }),
      prisma.menuItem.count({ where: { restaurantId } }),
      prisma.menuItem.count({ where: { restaurantId, isAvailable: true } }),
      prisma.menuItem.count({ where: { restaurantId, isAvailable: false } }),
      prisma.menuItem.count({ where: { restaurantId, isFeatured: true } }),
      prisma.branch.count({ where: { restaurantId } }),
      prisma.branch.count({ where: { restaurantId, isActive: true } }),
      prisma.customer.count({ where: { restaurantId } }),
      prisma.inventoryItem.count({ where: { restaurantId } }),
      prisma.order.count({ where: { restaurantId } }),
      prisma.order.aggregate({
        where: { restaurantId, paymentStatus: PaymentStatus.PAID },
        _sum: { totalAmount: true },
      }),
      prisma.order.count({ where: { restaurantId, status: OrderStatus.PENDING } }),
      prisma.reservation.count({ where: { restaurantId } }),
      prisma.inventoryItem.count({
        where: {
          restaurantId,
          OR: [
            { status: InventoryStatus.LOW_STOCK },
            { status: InventoryStatus.OUT_OF_STOCK },
          ],
        },
      }),
      prisma.category.findMany({
        where: { restaurantId },
        select: {
          name: true,
          _count: { select: { menuItems: true } },
        },
      }),
      prisma.menuItem.findMany({
        where: { restaurantId },
        select: { price: true },
      }),
      prisma.auditLog.findMany({
        where: { userId: restaurant.ownerId },
        include: {
          user: {
            select: { fullName: true, email: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      prisma.orderItem.findMany({
        where: { order: { restaurantId } },
      }),
    ]);

    const totalRevenue = paidRevenueResult._sum.totalAmount || 0;

    // Top Selling Food Calculation
    const itemMap: Record<string, { name: string; sales: number; revenue: number }> = {};
    orderItems.forEach((item) => {
      if (!itemMap[item.itemName]) {
        itemMap[item.itemName] = { name: item.itemName, sales: 0, revenue: 0 };
      }
      itemMap[item.itemName].sales += item.quantity;
      itemMap[item.itemName].revenue += item.quantity * item.unitPrice;
    });

    const topSellingFood = Object.values(itemMap)
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 4);

    // Format category distribution
    const categoryData = categoriesWithCounts
      .map((c) => ({
        name: c.name,
        value: c._count.menuItems,
      }))
      .filter((c) => c.value > 0);

    // Price brackets
    let bracketA = 0;
    let bracketB = 0;
    let bracketC = 0;
    let bracketD = 0;

    menuItemPrices.forEach((item) => {
      const price = item.price;
      if (price < 10) bracketA++;
      else if (price < 20) bracketB++;
      else if (price < 50) bracketC++;
      else bracketD++;
    });

    const priceData = [
      { name: "Under $10", count: bracketA },
      { name: "$10 - $20", count: bracketB },
      { name: "$20 - $50", count: bracketC },
      { name: "$50+", count: bracketD },
    ].filter((p) => p.count > 0);

    return {
      metrics: {
        totalCategories,
        totalMenuItems,
        availableItems,
        outOfStockItems,
        featuredItems,
        totalBranches,
        activeBranches,
        totalCustomers,
        inventoryCount,
        todaysOrders,
        totalRevenue,
        pendingOrders,
        totalReservations,
        lowStockAlert,
      },
      categoryData,
      priceData,
      recentLogs,
      topSellingFood,
    };
  } catch (error) {
    console.error("Failed to get dashboard analytics:", error);
    return {
      metrics: {
        totalCategories: 0,
        totalMenuItems: 0,
        availableItems: 0,
        outOfStockItems: 0,
        featuredItems: 0,
        totalBranches: 0,
        activeBranches: 0,
        totalCustomers: 0,
        inventoryCount: 0,
        todaysOrders: 0,
        totalRevenue: 0,
        pendingOrders: 0,
        totalReservations: 0,
        lowStockAlert: 0,
      },
      categoryData: [],
      priceData: [],
      recentLogs: [],
      topSellingFood: [],
    };
  }
}
