"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";

export async function addStockInAction(data: {
  stockItemId: string;
  quantity: number;
  purchasePrice?: number;
  supplierId?: string;
  invoiceNumber?: string;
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
  const qtyAfter = qtyBefore + qty;
  const price = data.purchasePrice !== undefined ? Number(data.purchasePrice) : stockItem.purchasePrice;

  // Update item stock quantity and price
  await prisma.stockItem.update({
    where: { id: stockItem.id },
    data: {
      currentQuantity: qtyAfter,
      purchasePrice: price,
    },
  });

  // Create Stock Transaction
  const transaction = await prisma.stockTransaction.create({
    data: {
      restaurantId: restaurant.id,
      branchId: stockItem.branchId,
      stockItemId: stockItem.id,
      supplierId: data.supplierId && data.supplierId !== "NONE" ? data.supplierId : stockItem.supplierId,
      type: "STOCK_IN",
      reason: "PURCHASE_IN",
      quantity: qty,
      quantityBefore: qtyBefore,
      quantityAfter: qtyAfter,
      purchasePrice: price,
      invoiceNumber: data.invoiceNumber?.trim() || null,
      notes: data.notes?.trim() || "Stock In entry",
      userName: data.userName?.trim() || restaurant.ownerName || "Manager",
    },
  });

  revalidatePath("/dashboard/stock");
  revalidatePath("/dashboard/stock/items");
  revalidatePath("/dashboard/stock/in");
  revalidatePath("/dashboard/stock/history");
  return { success: true, transaction };
}

export async function getStockInHistoryAction(branchId?: string, limit = 20) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return [];

  const transactions = await prisma.stockTransaction.findMany({
    where: {
      restaurantId: restaurant.id,
      ...(branchId ? { branchId } : {}),
      type: "STOCK_IN",
    },
    include: {
      stockItem: { select: { id: true, name: true, unit: true } },
      supplier: { select: { id: true, name: true, company: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return transactions.map((t) => ({
    ...t,
    createdAt: t.createdAt.toISOString(),
  }));
}
