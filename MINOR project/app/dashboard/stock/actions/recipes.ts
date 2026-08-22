"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";

export async function getRecipesAction(branchId?: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { recipes: [], menuItems: [], stockItems: [] };

  let targetBranchId = branchId;
  if (!targetBranchId) {
    const firstBranch = await prisma.branch.findFirst({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true },
    });
    if (firstBranch) targetBranchId = firstBranch.id;
  }

  if (!targetBranchId) return { recipes: [], menuItems: [], stockItems: [] };

  const [recipes, menuItems, stockItems] = await Promise.all([
    prisma.recipe.findMany({
      where: { restaurantId: restaurant.id, branchId: targetBranchId },
      include: {
        menuItem: { select: { id: true, name: true, price: true, category: { select: { name: true } } } },
        ingredients: {
          include: {
            stockItem: { select: { id: true, name: true, unit: true, currentQuantity: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.menuItem.findMany({
      where: { restaurantId: restaurant.id, isAvailable: true },
      select: { id: true, name: true, price: true },
      orderBy: { name: "asc" },
    }),
    prisma.stockItem.findMany({
      where: { restaurantId: restaurant.id, branchId: targetBranchId },
      select: { id: true, name: true, unit: true, currentQuantity: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    recipes: recipes.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })),
    menuItems,
    stockItems,
    selectedBranchId: targetBranchId,
  };
}

export async function saveRecipeAction(data: {
  menuItemId: string;
  branchId: string;
  description?: string;
  ingredients: { stockItemId: string; quantity: number; unit: string }[];
}) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { error: "Unauthorized access." };

  if (!data.menuItemId || !data.branchId || !data.ingredients || data.ingredients.length === 0) {
    return { error: "Menu item, branch, and at least one ingredient are required." };
  }

  const menuItem = await prisma.menuItem.findFirst({
    where: { id: data.menuItemId, restaurantId: restaurant.id },
  });

  if (!menuItem) return { error: "Menu item not found." };

  // Check if a recipe already exists for this menuItem and branch
  const existingRecipe = await prisma.recipe.findFirst({
    where: {
      restaurantId: restaurant.id,
      branchId: data.branchId,
      menuItemId: data.menuItemId,
    },
  });

  if (existingRecipe) {
    // Update recipe description and rebuild ingredients list
    await prisma.recipeIngredient.deleteMany({
      where: { recipeId: existingRecipe.id },
    });

    const recipe = await prisma.recipe.update({
      where: { id: existingRecipe.id },
      data: {
        name: menuItem.name,
        description: data.description?.trim() || null,
        ingredients: {
          create: data.ingredients.map((ing) => ({
            stockItemId: ing.stockItemId,
            quantity: Number(ing.quantity) || 0,
            unit: ing.unit || "g",
          })),
        },
      },
      include: { ingredients: true },
    });

    revalidatePath("/dashboard/stock/recipes");
    return { success: true, recipe };
  }

  // Create new Recipe
  const recipe = await prisma.recipe.create({
    data: {
      restaurantId: restaurant.id,
      branchId: data.branchId,
      menuItemId: data.menuItemId,
      name: menuItem.name,
      description: data.description?.trim() || null,
      ingredients: {
        create: data.ingredients.map((ing) => ({
          stockItemId: ing.stockItemId,
          quantity: Number(ing.quantity) || 0,
          unit: ing.unit || "g",
        })),
      },
    },
    include: { ingredients: true },
  });

  revalidatePath("/dashboard/stock/recipes");
  return { success: true, recipe };
}

export async function deleteRecipeAction(recipeId: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { error: "Unauthorized access." };

  await prisma.recipe.deleteMany({
    where: { id: recipeId, restaurantId: restaurant.id },
  });

  revalidatePath("/dashboard/stock/recipes");
  return { success: true };
}
