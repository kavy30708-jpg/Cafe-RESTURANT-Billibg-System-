"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { StockTransactionType, StockTransactionReason } from "@prisma/client";

export async function getStockHistoryAction(params: {
  branchId?: string;
  type?: string;
  reason?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { transactions: [], total: 0, pages: 0 };

  const page = params.page || 1;
  const limit = params.limit || 20;
  const skip = (page - 1) * limit;

  let targetBranchId = params.branchId;
  if (!targetBranchId) {
    const firstBranch = await prisma.branch.findFirst({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true },
    });
    if (firstBranch) targetBranchId = firstBranch.id;
  }

  if (!targetBranchId) return { transactions: [], total: 0, pages: 0 };

  const whereCondition: any = {
    restaurantId: restaurant.id,
    branchId: targetBranchId,
  };

  if (params.type && params.type !== "ALL") {
    whereCondition.type = params.type as StockTransactionType;
  }

  if (params.reason && params.reason !== "ALL") {
    whereCondition.reason = params.reason as StockTransactionReason;
  }

  if (params.search && params.search.trim()) {
    whereCondition.OR = [
      { stockItem: { name: { contains: params.search.trim(), mode: "insensitive" } } },
      { userName: { contains: params.search.trim(), mode: "insensitive" } },
      { invoiceNumber: { contains: params.search.trim(), mode: "insensitive" } },
    ];
  }

  const [transactions, total] = await Promise.all([
    prisma.stockTransaction.findMany({
      where: whereCondition,
      include: {
        stockItem: { select: { id: true, name: true, unit: true } },
        supplier: { select: { name: true } },
        order: { select: { orderNumber: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.stockTransaction.count({ where: whereCondition }),
  ]);

  return {
    transactions: transactions.map((t) => ({
      ...t,
      createdAt: t.createdAt.toISOString(),
    })),
    total,
    pages: Math.ceil(total / limit),
    selectedBranchId: targetBranchId,
  };
}
