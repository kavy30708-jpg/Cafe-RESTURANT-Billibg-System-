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
        },
        categoryData: [],
        priceData: [],
        recentLogs: [],
      };
    }

    const restaurantId = restaurant.id;

    // Fetch metric counts
    const [
      totalCategories,
      totalMenuItems,
      availableItems,
      outOfStockItems,
      featuredItems,
      categoriesWithCounts,
      menuItemPrices,
      recentLogs,
    ] = await Promise.all([
      prisma.category.count({ where: { restaurantId } }),
      prisma.menuItem.count({ where: { restaurantId } }),
      prisma.menuItem.count({ where: { restaurantId, isAvailable: true } }),
      prisma.menuItem.count({ where: { restaurantId, isAvailable: false } }),
      prisma.menuItem.count({ where: { restaurantId, isFeatured: true } }),
      prisma.category.findMany({
        where: { restaurantId },
        select: {
          name: true,
          _count: {
            select: { menuItems: true },
          },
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

    // Format category distribution
    const categoryData = categoriesWithCounts
      .map((c) => ({
        name: c.name,
        value: c._count.menuItems,
      }))
      .filter((c) => c.value > 0); // Only include categories with items

    // Calculate price brackets
    let bracketA = 0; // $0 - $10
    let bracketB = 0; // $10 - $20
    let bracketC = 0; // $20 - $50
    let bracketD = 0; // $50+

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
    ].filter((p) => p.count > 0); // Only show populated brackets

    return {
      metrics: {
        totalCategories,
        totalMenuItems,
        availableItems,
        outOfStockItems,
        featuredItems,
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
      },
      categoryData: [],
      priceData: [],
      recentLogs: [],
    };
  }
}
