"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createAuditLog } from "@/lib/validations/actions/audit";

const categorySchema = z.object({
  name: z.string().min(2, "Category Name must be at least 2 characters"),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
});

export async function getCategories(
  query: string = "",
  isActive: string = "all",
  page: number = 1,
  limit: number = 8,
  sortBy: string = "createdAt-desc",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || await getActiveRestaurant();
    if (!restaurant) return { categories: [], total: 0 };

    const skip = (page - 1) * limit;

    const where: any = {
      restaurantId: restaurant.id,
    };

    if (query) {
      where.OR = [
        { name: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
      ];
    }

    if (isActive !== "all") {
      where.isActive = isActive === "true";
    }

    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "name-asc") {
      orderBy = { name: "asc" };
    } else if (sortBy === "name-desc") {
      orderBy = { name: "desc" };
    }

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        select: {
          id: true,
          name: true,
          description: true,
          imageUrl: true,
          isActive: true,
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.category.count({ where }),
    ]);

    return { categories, total };
  } catch (error) {
    console.error("Failed to get categories:", error);
    return { categories: [], total: 0 };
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

    const existingCategory = await prisma.category.findFirst({
      where: { id, restaurantId: restaurant.id },
    });

    if (!existingCategory) return { error: "Category not found or access denied." };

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

    const existingCategory = await prisma.category.findFirst({
      where: { id, restaurantId: restaurant.id },
    });

    if (!existingCategory) return { error: "Category not found or access denied." };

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

    const existingCategory = await prisma.category.findFirst({
      where: { id, restaurantId: restaurant.id },
      select: { id: true, name: true },
    });

    if (!existingCategory) return { error: "Category not found or access denied." };

    // Delete category safely (cascades associated menu items)
    await prisma.category.delete({
      where: { id },
    });

    await createAuditLog(
      "DELETE_CATEGORY",
      `Deleted menu category "${existingCategory.name}"`
    );

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/menu");
    return { success: true, message: "Category deleted successfully." };
  } catch (error: any) {
    console.error("Delete category error:", error);
    return { error: error?.message || "Failed to delete category." };
  }
}

export async function deleteAllCategoriesAction() {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    await prisma.category.deleteMany({
      where: { restaurantId: restaurant.id },
    });

    await createAuditLog(
      "DELETE_ALL_CATEGORIES",
      `Deleted all menu categories for restaurant ${restaurant.name}`
    );

    revalidatePath("/dashboard/categories");
    revalidatePath("/dashboard/menu");
    return { success: true, message: "All categories deleted successfully." };
  } catch (error: any) {
    console.error("Delete all categories error:", error);
    return { error: error?.message || "Failed to delete all categories." };
  }
}
