"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";

export async function getDashboardAnalytics(passedRestaurant?: any) {
  try {
    const restaurant = passedRestaurant || await getActiveRestaurant();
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
        },
        categoryData: [],
        priceData: [],
        recentLogs: [],
      };
    }

    const restaurantId = restaurant.id;

    // Execute optimized parallel database queries
    const [
      totalCategories,
      totalMenuItems,
      availableItems,
      featuredItems,
      totalBranches,
      activeBranches,
      categoriesWithCounts,
      priceBracketA,
      priceBracketB,
      priceBracketC,
      priceBracketD,
      recentLogs,
    ] = await Promise.all([
      prisma.category.count({ where: { restaurantId } }),
      prisma.menuItem.count({ where: { restaurantId } }),
      prisma.menuItem.count({ where: { restaurantId, isAvailable: true } }),
      prisma.menuItem.count({ where: { restaurantId, isFeatured: true } }),
      prisma.branch.count({ where: { restaurantId } }),
      prisma.branch.count({ where: { restaurantId, isActive: true } }),
      prisma.category.findMany({
        where: { restaurantId },
        select: {
          name: true,
          _count: {
            select: { menuItems: true },
          },
        },
      }),
      prisma.menuItem.count({ where: { restaurantId, price: { lt: 100 } } }),
      prisma.menuItem.count({ where: { restaurantId, price: { gte: 100, lt: 200 } } }),
      prisma.menuItem.count({ where: { restaurantId, price: { gte: 200, lt: 300 } } }),
      prisma.menuItem.count({ where: { restaurantId, price: { gte: 300 } } }),
      prisma.auditLog.findMany({
        where: { userId: restaurant.ownerId },
        select: {
          id: true,
          action: true,
          details: true,
          createdAt: true,
          user: {
            select: {
              fullName: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    const outOfStockItems = Math.max(0, totalMenuItems - availableItems);

    // Format category distribution
    const categoryData = categoriesWithCounts
      .map((c) => ({
        name: c.name,
        value: c._count.menuItems,
      }))
      .filter((c) => c.value > 0);

    const priceData = [
      { name: "Under ₹100", count: priceBracketA },
      { name: "₹100 - ₹200", count: priceBracketB },
      { name: "₹200 - ₹300", count: priceBracketC },
      { name: "₹300+", count: priceBracketD },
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
      },
      categoryData,
      priceData,
      recentLogs,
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
      },
      categoryData: [],
      priceData: [],
      recentLogs: [],
    };
  }
}
