"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAuditLog } from "@/lib/actions/audit";

const categorySchema = z.object({
  name: z.string().min(2, "Category Name must be at least 2 characters"),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
});

export async function getCategories(query: string = "", passedRestaurant?: any) {
  try {
    const restaurant = passedRestaurant || await getActiveRestaurant();
    if (!restaurant) return [];

    return await prisma.category.findMany({
      where: {
        restaurantId: restaurant.id,
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to get categories:", error);
    return [];
  }
}

export async function createCategory(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = categorySchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;

    const category = await prisma.category.create({
      data: {
        name: data.name,
        description: data.description || null,
        imageUrl: data.imageUrl || null,
        restaurantId: restaurant.id,
      },
    });

    await createAuditLog(
      "CREATE_CATEGORY",
      `Created menu category "${category.name}"`
    );

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/menu");
    return { success: true, message: "Category created successfully." };
  } catch (error: any) {
    console.error("Create category error:", error);
    return { error: error?.message || "Failed to create category." };
  }
}

export async function updateCategory(id: string, formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = categorySchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;

    await prisma.category.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description || null,
        imageUrl: data.imageUrl || null,
      },
    });

    await createAuditLog(
      "UPDATE_CATEGORY",
      `Updated category details for "${data.name}"`
    );

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/menu");
    return { success: true, message: "Category updated successfully." };
  } catch (error: any) {
    console.error("Update category error:", error);
    return { error: error?.message || "Failed to update category." };
  }
}

export async function toggleCategoryStatus(id: string, isActive: boolean) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const category = await prisma.category.update({
      where: { id },
      data: { isActive },
    });

    await createAuditLog(
      "TOGGLE_CATEGORY_STATUS",
      `Changed category "${category.name}" status to ${isActive ? "Active" : "Inactive"}`
    );

    revalidatePath("/dashboard/categories");
    return { success: true, message: `Category status updated successfully.` };
  } catch (error: any) {
    console.error("Toggle category status error:", error);
    return { error: error?.message || "Failed to toggle category status." };
  }
}

export async function deleteCategory(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    // Check if category contains active menu items
    const menuItemsCount = await prisma.menuItem.count({
      where: { categoryId: id },
    });

    if (menuItemsCount > 0) {
      return { error: `Cannot delete category. It contains ${menuItemsCount} menu items.` };
    }

    // Fetch details before delete
    const category = await prisma.category.findUnique({
      where: { id },
      select: { name: true },
    });

    await prisma.category.delete({
      where: { id },
    });

    if (category) {
      await createAuditLog(
        "DELETE_CATEGORY",
        `Deleted menu category "${category.name}"`
      );
    }

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/menu");
    return { success: true, message: "Category deleted successfully." };
  } catch (error: any) {
    console.error("Delete category error:", error);
    return { error: error?.message || "Failed to delete category." };
  }
}
