"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { StockTransactionReason } from "@prisma/client";

export async function addStockOutAction(data: {
  stockItemId: string;
  quantity: number;
  reason: StockTransactionReason;
  notes?: string;
  userName?: string;
}) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { error: "Unauthorized access." };

  const qty = Number(data.quantity);
  if (!data.stockItemId || isNaN(qty) || qty <= 0) {
    return { error: "Valid stock item and quantity are required." };
  }

  const stockItem = await prisma.stockItem.findFirst({
    where: { id: data.stockItemId, restaurantId: restaurant.id },
  });

  if (!stockItem) return { error: "Stock item not found." };

  const qtyBefore = stockItem.currentQuantity;
  const qtyAfter = Math.max(0, qtyBefore - qty);

  // Update item stock quantity
  await prisma.stockItem.update({
    where: { id: stockItem.id },
    data: {
      currentQuantity: qtyAfter,
    },
  });

  // Create Stock Transaction
  const transaction = await prisma.stockTransaction.create({
    data: {
      restaurantId: restaurant.id,
      branchId: stockItem.branchId,
      stockItemId: stockItem.id,
      type: "STOCK_OUT",
      reason: data.reason || "KITCHEN_USAGE",
      quantity: qty,
      quantityBefore: qtyBefore,
      quantityAfter: qtyAfter,
      purchasePrice: stockItem.purchasePrice,
      notes: data.notes?.trim() || `Stock Out (${data.reason})`,
      userName: data.userName?.trim() || restaurant.ownerName || "Staff",
    },
  });

  revalidatePath("/dashboard/stock");
  revalidatePath("/dashboard/stock/items");
  revalidatePath("/dashboard/stock/out");
  revalidatePath("/dashboard/stock/history");
  return { success: true, transaction };
}

export async function getStockOutHistoryAction(branchId?: string, limit = 20) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return [];

  const transactions = await prisma.stockTransaction.findMany({
    where: {
      restaurantId: restaurant.id,
      ...(branchId ? { branchId } : {}),
      type: "STOCK_OUT",
    },
    include: {
      stockItem: { select: { id: true, name: true, unit: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return transactions.map((t) => ({
    ...t,
    createdAt: t.createdAt.toISOString(),
  }));
}
