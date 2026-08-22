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
      // Auto-create a default workspace for the owner (No default branches/menu/demo data created)
      const uniqueSlug = `restaurant-${dbUser.id.substring(0, 8)}-${crypto.randomUUID().substring(0, 6)}`;
      restaurant = await prisma.restaurant.create({
        data: {
          name: dbUser.fullName ? `${dbUser.fullName}'s Restaurant` : "My Restaurant",
          slug: uniqueSlug,
          ownerId: dbUser.id,
          ownerName: dbUser.fullName,
          email: dbUser.email,
          currency: "INR",
          timezone: "Asia/Kolkata",
        },
      });
    }

    return restaurant;
  } catch (error) {
    console.error("Prisma error in getActiveRestaurant:", error);
    return null;
  }
});
