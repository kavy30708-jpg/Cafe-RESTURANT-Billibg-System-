"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAuditLog } from "@/lib/validations/actions/audit";

const restaurantProfileSchema = z.object({
  name: z.string().min(2, "Restaurant Name must be at least 2 characters"),
  logoUrl: z.string().optional().nullable(),
  ownerName: z.string().min(2, "Owner Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits").optional().nullable().or(z.literal("")),
  email: z.string().email("Invalid email address").optional().nullable().or(z.literal("")),
  gstNumber: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Invalid GST Number format").optional().nullable().or(z.literal("")),
  address: z.string().min(5, "Address must be at least 5 characters").optional().nullable().or(z.literal("")),
  openingTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid opening time format (HH:MM)").optional().nullable().or(z.literal("")),
  closingTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid closing time format (HH:MM)").optional().nullable().or(z.literal("")),
  currency: z.string().min(1, "Currency is required"),
  timezone: z.string().min(1, "Timezone is required"),
});

export async function updateRestaurantProfile(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) {
      return { error: "No active restaurant found or unauthorized." };
    }

    const result = restaurantProfileSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;

    // Clean up empty strings to nulls
    const updatedData = {
      name: data.name,
      logoUrl: data.logoUrl || null,
      ownerName: data.ownerName,
      phone: data.phone || null,
      email: data.email || null,
      gstNumber: data.gstNumber || null,
      address: data.address || null,
      openingTime: data.openingTime || null,
      closingTime: data.closingTime || null,
      currency: data.currency,
      timezone: data.timezone,
    };

    await prisma.restaurant.update({
      where: { id: restaurant.id },
      data: updatedData,
    });

    await createAuditLog(
      "UPDATE_PROFILE",
      `Updated restaurant profile details for "${updatedData.name}"`
    );

    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard");

    return { success: true, message: "Profile settings saved successfully." };
  } catch (error: any) {
    console.error("Profile update action error:", error);
    return { error: error?.message || "Failed to update profile settings." };
  }
}
