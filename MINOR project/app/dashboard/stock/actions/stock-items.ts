"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";

export async function getActiveBranchesAction() {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return [];

  return prisma.branch.findMany({
    where: { restaurantId: restaurant.id, isActive: true },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}

export async function getStockItemsAction(params: {
  branchId?: string;
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
}) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { items: [], total: 0, pages: 0, categories: [] };

  const page = params.page || 1;
  const limit = params.limit || 15;
  const skip = (page - 1) * limit;

  // Resolve target branchId (or fallback to first active branch)
  let branchId = params.branchId;
  if (!branchId) {
    const firstBranch = await prisma.branch.findFirst({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true },
    });
    if (firstBranch) branchId = firstBranch.id;
  }

  if (!branchId) {
    return { items: [], total: 0, pages: 0, categories: [] };
  }

  const whereCondition: any = {
    restaurantId: restaurant.id,
    branchId: branchId,
  };

  if (params.search && params.search.trim()) {
    whereCondition.name = {
      contains: params.search.trim(),
      mode: "insensitive",
    };
  }

  if (params.category && params.category !== "ALL") {
    whereCondition.category = params.category;
  }

  const [items, total, categoriesRaw] = await Promise.all([
    prisma.stockItem.findMany({
      where: whereCondition,
      include: {
        supplier: {
          select: { id: true, name: true, company: true },
        },
      },
      orderBy: { updatedAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.stockItem.count({ where: whereCondition }),
    prisma.stockItem.findMany({
      where: { restaurantId: restaurant.id, branchId },
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  const categories = categoriesRaw.map((c) => c.category).filter(Boolean);

  return {
    items: items.map((item) => ({
      ...item,
      expiryDate: item.expiryDate ? item.expiryDate.toISOString().split("T")[0] : null,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
    total,
    pages: Math.ceil(total / limit),
    categories,
    selectedBranchId: branchId,
  };
}

export async function addStockItemAction(data: {
  branchId: string;
  name: string;
  category: string;
  unit: string;
  currentQuantity: number;
  minQuantity: number;
  purchasePrice: number;
  supplierId?: string;
  expiryDate?: string;
}) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { error: "Unauthorized access." };

  if (!data.name || !data.unit || !data.branchId) {
    return { error: "Item name, unit and branch are required." };
  }

  const stockItem = await prisma.stockItem.create({
    data: {
      restaurantId: restaurant.id,
      branchId: data.branchId,
      name: data.name.trim(),
      category: data.category?.trim() || "General",
      unit: data.unit.trim(),
      currentQuantity: Number(data.currentQuantity) || 0,
      minQuantity: Number(data.minQuantity) || 0,
      purchasePrice: Number(data.purchasePrice) || 0,
      supplierId: data.supplierId && data.supplierId !== "NONE" ? data.supplierId : null,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
    },
  });

  // Log initial stock transaction if initial quantity > 0
  if (stockItem.currentQuantity > 0) {
    await prisma.stockTransaction.create({
      data: {
        restaurantId: restaurant.id,
        branchId: data.branchId,
        stockItemId: stockItem.id,
        supplierId: stockItem.supplierId,
        type: "STOCK_IN",
        reason: "PURCHASE_IN",
        quantity: stockItem.currentQuantity,
        quantityBefore: 0,
        quantityAfter: stockItem.currentQuantity,
        purchasePrice: stockItem.purchasePrice,
        notes: "Initial stock entry",
      },
    });
  }

  revalidatePath("/dashboard/stock");
  revalidatePath("/dashboard/stock/items");
  return { success: true, item: stockItem };
}

export async function updateStockItemAction(
  id: string,
  data: {
    name: string;
    category: string;
    unit: string;
    currentQuantity: number;
    minQuantity: number;
    purchasePrice: number;
    supplierId?: string;
    expiryDate?: string;
  }
) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { error: "Unauthorized access." };

  const existing = await prisma.stockItem.findFirst({
    where: { id, restaurantId: restaurant.id },
  });

  if (!existing) return { error: "Stock item not found." };

  const updated = await prisma.stockItem.update({
    where: { id },
    data: {
      name: data.name.trim(),
      category: data.category?.trim() || "General",
      unit: data.unit.trim(),
      currentQuantity: Number(data.currentQuantity) || 0,
      minQuantity: Number(data.minQuantity) || 0,
      purchasePrice: Number(data.purchasePrice) || 0,
      supplierId: data.supplierId && data.supplierId !== "NONE" ? data.supplierId : null,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
    },
  });

  revalidatePath("/dashboard/stock");
  revalidatePath("/dashboard/stock/items");
  return { success: true, item: updated };
}

export async function deleteStockItemAction(id: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { error: "Unauthorized access." };

  await prisma.stockItem.deleteMany({
    where: { id, restaurantId: restaurant.id },
  });

  revalidatePath("/dashboard/stock");
  revalidatePath("/dashboard/stock/items");
  return { success: true };
}

export async function getDashboardStockMetricsAction(branchId?: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    return {
      totalItems: 0,
      inStockCount: 0,
      lowStockCount: 0,
      outOfStockCount: 0,
      totalStockValue: 0,
      lowStockAlerts: [],
    };
  }

  let targetBranchId = branchId;
  if (!targetBranchId) {
    const firstBranch = await prisma.branch.findFirst({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true },
    });
    if (firstBranch) targetBranchId = firstBranch.id;
  }

  if (!targetBranchId) {
    return {
      totalItems: 0,
      inStockCount: 0,
      lowStockCount: 0,
      outOfStockCount: 0,
      totalStockValue: 0,
      lowStockAlerts: [],
    };
  }

  const items = await prisma.stockItem.findMany({
    where: { restaurantId: restaurant.id, branchId: targetBranchId },
    select: {
      id: true,
      name: true,
      unit: true,
      currentQuantity: true,
      minQuantity: true,
      purchasePrice: true,
    },
  });

  let totalItems = items.length;
  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  let totalStockValue = 0;
  const lowStockAlerts: { id: string; name: string; remaining: number; unit: string; status: "LOW" | "OUT" }[] = [];

  for (const item of items) {
    const val = item.currentQuantity * item.purchasePrice;
    totalStockValue += val;

    if (item.currentQuantity <= 0) {
      outOfStockCount++;
      lowStockAlerts.push({
        id: item.id,
        name: item.name,
        remaining: item.currentQuantity,
        unit: item.unit,
        status: "OUT",
      });
    } else if (item.currentQuantity <= item.minQuantity) {
      lowStockCount++;
      lowStockAlerts.push({
        id: item.id,
        name: item.name,
        remaining: item.currentQuantity,
        unit: item.unit,
        status: "LOW",
      });
    } else {
      inStockCount++;
    }
  }

  return {
    totalItems,
    inStockCount,
    lowStockCount,
    outOfStockCount,
    totalStockValue,
    lowStockAlerts,
    selectedBranchId: targetBranchId,
  };
}
