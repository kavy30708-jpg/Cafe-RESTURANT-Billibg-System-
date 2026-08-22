"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAuditLog } from "@/lib/validations/actions/audit";

const menuItemSchema = z.object({
  name: z.string().min(2, "Food Name must be at least 2 characters"),
  categoryId: z.string().min(1, "Category is required"),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  price: z.preprocess((val) => parseFloat(val as string), z.number().min(0, "Price must be a positive number")),
  discount: z.preprocess((val) => parseFloat(val as string || "0"), z.number().min(0).max(100, "Discount must be between 0% and 100%").optional().default(0)),
  tax: z.preprocess((val) => parseFloat(val as string || "0"), z.number().min(0).max(100, "Tax must be between 0% and 100%").optional().default(0)),
  prepTime: z.preprocess((val) => parseInt(val as string || "15", 10), z.number().min(1, "Preparation time must be at least 1 minute").optional().default(15)),
  isAvailable: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isVeg: z.boolean().optional().default(true),
  spicyLevel: z.string().default("MEDIUM"),
});

export async function getMenuItems(
  search: string = "",
  categoryId: string = "all",
  isVeg: string = "all",
  isAvailable: string = "all",
  page: number = 1,
  limit: number = 6,
  sortBy: string = "createdAt-desc",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || await getActiveRestaurant();
    if (!restaurant) return { menuItems: [], total: 0 };

    const skip = (page - 1) * limit;

    const where: any = {
      restaurantId: restaurant.id,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (categoryId !== "all") {
      where.categoryId = categoryId;
    }

    if (isVeg !== "all") {
      where.isVeg = isVeg === "true";
    }

    if (isAvailable !== "all") {
      where.isAvailable = isAvailable === "true";
    }

    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "price-asc") {
      orderBy = { price: "asc" };
    } else if (sortBy === "price-desc") {
      orderBy = { price: "desc" };
    } else if (sortBy === "name-asc") {
      orderBy = { name: "asc" };
    } else if (sortBy === "name-desc") {
      orderBy = { name: "desc" };
    } else if (sortBy === "prepTime-asc") {
      orderBy = { prepTime: "asc" };
    } else if (sortBy === "discount-desc") {
      orderBy = { discount: "desc" };
    }

    const [menuItems, total] = await Promise.all([
      prisma.menuItem.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          imageUrl: true,
          price: true,
          discount: true,
          tax: true,
          prepTime: true,
          isAvailable: true,
          isFeatured: true,
          isVeg: true,
          spicyLevel: true,
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.menuItem.count({ where }),
    ]);

    return { menuItems, total };
  } catch (error) {
    console.error("Failed to get menu items:", error);
    return { menuItems: [], total: 0 };
  }
}

export async function createMenuItem(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = menuItemSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;

    // Verify category belongs strictly to this restaurant
    const categoryExists = await prisma.category.findFirst({
      where: { id: data.categoryId, restaurantId: restaurant.id },
    });

    if (!categoryExists) {
      return { error: "Invalid category selected for your restaurant workspace." };
    }

    const menuItem = await prisma.menuItem.create({
      data: {
        name: data.name,
        categoryId: data.categoryId,
        description: data.description || null,
        imageUrl: data.imageUrl || null,
        price: data.price,
        discount: data.discount,
        tax: data.tax,
        prepTime: data.prepTime,
        isAvailable: data.isAvailable,
        isFeatured: data.isFeatured,
        isVeg: data.isVeg,
        spicyLevel: data.spicyLevel,
        restaurantId: restaurant.id,
      },
    });

    await createAuditLog(
      "CREATE_MENU_ITEM",
      `Created food item "${menuItem.name}"`
    );

    revalidatePath("/dashboard/menu");
    revalidatePath("/dashboard");
    return { success: true, message: "Menu item created successfully." };
  } catch (error: any) {
    console.error("Create menu item error:", error);
    return { error: error?.message || "Failed to create menu item." };
  }
}

export async function updateMenuItem(id: string, formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const existingMenuItem = await prisma.menuItem.findFirst({
      where: { id, restaurantId: restaurant.id },
    });

    if (!existingMenuItem) return { error: "Menu item not found or access denied." };

    const result = menuItemSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;

    // Verify category belongs to this restaurant
    const categoryExists = await prisma.category.findFirst({
      where: { id: data.categoryId, restaurantId: restaurant.id },
    });

    if (!categoryExists) {
      return { error: "Invalid category selected for your restaurant workspace." };
    }

    await prisma.menuItem.update({
      where: { id },
      data: {
        name: data.name,
        categoryId: data.categoryId,
        description: data.description || null,
        imageUrl: data.imageUrl || null,
        price: data.price,
        discount: data.discount,
        tax: data.tax,
        prepTime: data.prepTime,
        isAvailable: data.isAvailable,
        isFeatured: data.isFeatured,
        isVeg: data.isVeg,
        spicyLevel: data.spicyLevel,
      },
    });

    await createAuditLog(
      "UPDATE_MENU_ITEM",
      `Updated details for food item "${data.name}"`
    );

    revalidatePath("/dashboard/menu");
    revalidatePath("/dashboard");
    return { success: true, message: "Menu item updated successfully." };
  } catch (error: any) {
    console.error("Update menu item error:", error);
    return { error: error?.message || "Failed to update menu item." };
  }
}

export async function toggleMenuItemAvailability(id: string, isAvailable: boolean) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const existing = await prisma.menuItem.findFirst({
      where: { id, restaurantId: restaurant.id },
    });

    if (!existing) return { error: "Menu item not found or access denied." };

    const menuItem = await prisma.menuItem.update({
      where: { id },
      data: { isAvailable },
    });

    await createAuditLog(
      "TOGGLE_MENU_ITEM_AVAILABILITY",
      `Changed food item "${menuItem.name}" status to ${isAvailable ? "In Stock" : "Out of Stock"}`
    );

    revalidatePath("/dashboard/menu");
    revalidatePath("/dashboard");
    return { success: true, message: `Availability status updated.` };
  } catch (error: any) {
    console.error("Toggle item availability error:", error);
    return { error: error?.message || "Failed to toggle availability." };
  }
}

export async function toggleMenuItemFeatured(id: string, isFeatured: boolean) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const existing = await prisma.menuItem.findFirst({
      where: { id, restaurantId: restaurant.id },
    });

    if (!existing) return { error: "Menu item not found or access denied." };

    const menuItem = await prisma.menuItem.update({
      where: { id },
      data: { isFeatured },
    });

    await createAuditLog(
      "TOGGLE_MENU_ITEM_FEATURED",
      `${isFeatured ? "Featured" : "Unfeatured"} food item "${menuItem.name}"`
    );

    revalidatePath("/dashboard/menu");
    revalidatePath("/dashboard");
    return { success: true, message: `Featured status updated.` };
  } catch (error: any) {
    console.error("Toggle item featured error:", error);
    return { error: error?.message || "Failed to toggle featured status." };
  }
}

export async function deleteMenuItem(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const existing = await prisma.menuItem.findFirst({
      where: { id, restaurantId: restaurant.id },
      select: { name: true },
    });

    if (!existing) return { error: "Menu item not found or access denied." };

    await prisma.menuItem.delete({
      where: { id },
    });

    await createAuditLog(
      "DELETE_MENU_ITEM",
      `Deleted food item "${existing.name}"`
    );

    revalidatePath("/dashboard/menu");
    revalidatePath("/dashboard");
    return { success: true, message: "Menu item deleted successfully." };
  } catch (error: any) {
    console.error("Delete menu item error:", error);
    return { error: error?.message || "Failed to delete menu item." };
  }
}

export async function deleteAllMenuItemsAction() {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    await prisma.menuItem.deleteMany({
      where: { restaurantId: restaurant.id },
    });

    await createAuditLog(
      "DELETE_ALL_MENU_ITEMS",
      `Deleted all menu items for restaurant ${restaurant.name}`
    );

    revalidatePath("/dashboard/menu");
    revalidatePath("/dashboard");
    return { success: true, message: "All menu items deleted successfully." };
  } catch (error: any) {
    console.error("Delete all menu items error:", error);
    return { error: error?.message || "Failed to delete all menu items." };
  }
}
