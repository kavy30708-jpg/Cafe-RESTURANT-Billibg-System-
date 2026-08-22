import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

export const getActiveRestaurant = cache(async () => {
  try {
    const supabase = await createClient();
    const {
      data: { user: supabaseUser },
    } = await supabase.auth.getUser();

    if (!supabaseUser) return null;

    // Query user and their owned restaurants in a single request
    const dbUser = await prisma.user.findUnique({
      where: { supabaseId: supabaseUser.id },
      include: {
        ownedRestaurants: {
          take: 1,
        },
      },
    });

    if (!dbUser) return null;

    let restaurant = dbUser.ownedRestaurants[0] || null;

    if (!restaurant) {
      // Auto-create a default restaurant for the owner
      const uniqueSlug = `restaurant-${dbUser.id.substring(0, 5)}-${Math.random().toString(36).substring(2, 6)}`;
      restaurant = await prisma.restaurant.create({
        data: {
          name: "My Restaurant",
          slug: uniqueSlug,
          ownerId: dbUser.id,
          ownerName: dbUser.fullName,
          email: dbUser.email,
          currency: "USD",
          timezone: "UTC",
        },
      });
    }

    return restaurant;
  } catch (error) {
    console.error("Prisma error in getActiveRestaurant:", error);
    return null;
  }
});
