"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";

export async function getStockReportsAction(params: {
  branchId?: string;
  period?: "TODAY" | "7DAYS" | "30DAYS" | "CUSTOM";
  startDate?: string;
  endDate?: string;
}) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    return {
      totalPurchasesCost: 0,
      totalStockUsedCost: 0,
      totalWastageCost: 0,
      currentStockValue: 0,
      lowStockItemsCount: 0,
      outOfStockItemsCount: 0,
      mostUsedIngredient: null,
      lowStockItemsList: [],
      outOfStockItemsList: [],
      usageByReason: [],
    };
  }

  let targetBranchId = params.branchId;
  if (!targetBranchId) {
    const firstBranch = await prisma.branch.findFirst({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true },
    });
    if (firstBranch) targetBranchId = firstBranch.id;
  }

  if (!targetBranchId) {
    return {
      totalPurchasesCost: 0,
      totalStockUsedCost: 0,
      totalWastageCost: 0,
      currentStockValue: 0,
      lowStockItemsCount: 0,
      outOfStockItemsCount: 0,
      mostUsedIngredient: null,
      lowStockItemsList: [],
      outOfStockItemsList: [],
      usageByReason: [],
    };
  }

  // Calculate start date & end date based on period
  const now = new Date();
  let start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  let end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const period = params.period || "TODAY";
  if (period === "7DAYS") {
    start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (period === "30DAYS") {
    start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (period === "CUSTOM" && params.startDate) {
    start = new Date(params.startDate);
    if (params.endDate) {
      end = new Date(params.endDate);
      end.setHours(23, 59, 59, 999);
    }
  }

  const [stockItems, transactions] = await Promise.all([
    prisma.stockItem.findMany({
      where: { restaurantId: restaurant.id, branchId: targetBranchId },
      select: {
        id: true,
        name: true,
        unit: true,
        currentQuantity: true,
        minQuantity: true,
        purchasePrice: true,
      },
    }),
    prisma.stockTransaction.findMany({
      where: {
        restaurantId: restaurant.id,
        branchId: targetBranchId,
        createdAt: { gte: start, lte: end },
      },
      select: {
        id: true,
        type: true,
        reason: true,
        quantity: true,
        purchasePrice: true,
        stockItemId: true,
        stockItem: { select: { id: true, name: true, unit: true, purchasePrice: true } },
      },
      take: 2000,
    }),
  ]);

  let currentStockValue = 0;
  const lowStockItemsList: any[] = [];
  const outOfStockItemsList: any[] = [];

  for (const item of stockItems) {
    currentStockValue += item.currentQuantity * item.purchasePrice;
    if (item.currentQuantity <= 0) {
      outOfStockItemsList.push(item);
    } else if (item.currentQuantity <= item.minQuantity) {
      lowStockItemsList.push(item);
    }
  }

  let totalPurchasesCost = 0;
  let totalStockUsedCost = 0;
  let totalWastageCost = 0;

  const usageByIngredientMap = new Map<string, { name: string; unit: string; totalQty: number; totalCost: number }>();
  const usageByReasonMap = new Map<string, number>();

  for (const t of transactions) {
    const cost = t.quantity * (t.purchasePrice || t.stockItem.purchasePrice || 0);

    if (t.type === "STOCK_IN") {
      totalPurchasesCost += cost;
    } else if (t.type === "STOCK_OUT") {
      if (t.reason === "WASTAGE" || t.reason === "DAMAGED" || t.reason === "EXPIRED") {
        totalWastageCost += cost;
      }
      totalStockUsedCost += cost;

      const reasonCount = usageByReasonMap.get(t.reason) || 0;
      usageByReasonMap.set(t.reason, reasonCount + cost);

      const itemId = t.stockItemId;
      const existing = usageByIngredientMap.get(itemId) || {
        name: t.stockItem.name,
        unit: t.stockItem.unit,
        totalQty: 0,
        totalCost: 0,
      };
      existing.totalQty += t.quantity;
      existing.totalCost += cost;
      usageByIngredientMap.set(itemId, existing);
    }
  }

  // Find most used ingredient
  let mostUsedIngredient: { name: string; quantity: number; unit: string; cost: number } | null = null;
  let maxQty = -1;
  for (const [, item] of usageByIngredientMap.entries()) {
    if (item.totalQty > maxQty) {
      maxQty = item.totalQty;
      mostUsedIngredient = {
        name: item.name,
        quantity: Math.round(item.totalQty * 100) / 100,
        unit: item.unit,
        cost: Math.round(item.totalCost * 100) / 100,
      };
    }
  }

  const usageByReason = Array.from(usageByReasonMap.entries()).map(([reason, amount]) => ({
    reason,
    amount: Math.round(amount * 100) / 100,
  }));

  return {
    totalPurchasesCost: Math.round(totalPurchasesCost * 100) / 100,
    totalStockUsedCost: Math.round(totalStockUsedCost * 100) / 100,
    totalWastageCost: Math.round(totalWastageCost * 100) / 100,
    currentStockValue: Math.round(currentStockValue * 100) / 100,
    lowStockItemsCount: lowStockItemsList.length,
    outOfStockItemsCount: outOfStockItemsList.length,
    mostUsedIngredient,
    lowStockItemsList,
    outOfStockItemsList,
    usageByReason,
    period,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };
}
