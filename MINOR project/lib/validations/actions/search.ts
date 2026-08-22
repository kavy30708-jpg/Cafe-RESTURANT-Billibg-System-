"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";

export async function globalSearch(query: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) {
      return { branches: [], categories: [], menuItems: [] };
    }

    const restaurantId = restaurant.id;
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      return { branches: [], categories: [], menuItems: [] };
    }

    const [branches, categories, menuItems] = await Promise.all([
      prisma.branch.findMany({
        where: {
          restaurantId,
          OR: [
            { name: { contains: cleanQuery, mode: "insensitive" } },
            { city: { contains: cleanQuery, mode: "insensitive" } },
            { address: { contains: cleanQuery, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          name: true,
          city: true,
          address: true,
          phone: true,
          isActive: true,
        },
        orderBy: { name: "asc" },
        take: 10,
      }),
      prisma.category.findMany({
        where: {
          restaurantId,
          OR: [
            { name: { contains: cleanQuery, mode: "insensitive" } },
            { description: { contains: cleanQuery, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          name: true,
          description: true,
          imageUrl: true,
          isActive: true,
        },
        orderBy: { name: "asc" },
        take: 10,
      }),
      prisma.menuItem.findMany({
        where: {
          restaurantId,
          OR: [
            { name: { contains: cleanQuery, mode: "insensitive" } },
            { description: { contains: cleanQuery, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          name: true,
          description: true,
          imageUrl: true,
          price: true,
          isVeg: true,
          isAvailable: true,
          spicyLevel: true,
          category: {
            select: { name: true },
          },
        },
        orderBy: { name: "asc" },
        take: 15,
      }),
    ]);

    return { branches, categories, menuItems };
  } catch (err) {
    console.error("Global search failed:", err);
    return { branches: [], categories: [], menuItems: [] };
  }
}
