"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";

export async function getSuppliersAction(branchId?: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return [];

  let targetBranchId = branchId;
  if (!targetBranchId) {
    const firstBranch = await prisma.branch.findFirst({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true },
    });
    if (firstBranch) targetBranchId = firstBranch.id;
  }

  if (!targetBranchId) return [];

  const suppliers = await prisma.supplier.findMany({
    where: { restaurantId: restaurant.id, branchId: targetBranchId },
    include: {
      _count: {
        select: { stockItems: true, stockTransactions: true },
      },
    },
    orderBy: { name: "asc" },
  });

  return suppliers.map((s) => ({
    ...s,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  }));
}

export async function addSupplierAction(data: {
  branchId: string;
  name: string;
  company?: string;
  mobile: string;
  address?: string;
  itemsSupplied?: string;
}) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { error: "Unauthorized access." };

  if (!data.name || !data.mobile || !data.branchId) {
    return { error: "Supplier name, mobile number, and branch are required." };
  }

  const supplier = await prisma.supplier.create({
    data: {
      restaurantId: restaurant.id,
      branchId: data.branchId,
      name: data.name.trim(),
      company: data.company?.trim() || null,
      mobile: data.mobile.trim(),
      address: data.address?.trim() || null,
      itemsSupplied: data.itemsSupplied?.trim() || null,
    },
  });

  revalidatePath("/dashboard/stock/suppliers");
  revalidatePath("/dashboard/stock/items");
  return { success: true, supplier };
}

export async function updateSupplierAction(
  id: string,
  data: {
    name: string;
    company?: string;
    mobile: string;
    address?: string;
    itemsSupplied?: string;
  }
) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { error: "Unauthorized access." };

  const existing = await prisma.supplier.findFirst({
    where: { id, restaurantId: restaurant.id },
  });

  if (!existing) return { error: "Supplier not found." };

  const updated = await prisma.supplier.update({
    where: { id },
    data: {
      name: data.name.trim(),
      company: data.company?.trim() || null,
      mobile: data.mobile.trim(),
      address: data.address?.trim() || null,
      itemsSupplied: data.itemsSupplied?.trim() || null,
    },
  });

  revalidatePath("/dashboard/stock/suppliers");
  revalidatePath("/dashboard/stock/items");
  return { success: true, supplier: updated };
}

export async function deleteSupplierAction(id: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { error: "Unauthorized access." };

  await prisma.supplier.deleteMany({
    where: { id, restaurantId: restaurant.id },
  });

  revalidatePath("/dashboard/stock/suppliers");
  revalidatePath("/dashboard/stock/items");
  return { success: true };
}

export async function getSupplierPurchaseHistoryAction(supplierId: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return { supplier: null, transactions: [] };

  const supplier = await prisma.supplier.findFirst({
    where: { id: supplierId, restaurantId: restaurant.id },
  });

  if (!supplier) return { supplier: null, transactions: [] };

  const transactions = await prisma.stockTransaction.findMany({
    where: {
      supplierId,
      restaurantId: restaurant.id,
      type: "STOCK_IN",
    },
    include: {
      stockItem: { select: { name: true, unit: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return {
    supplier: {
      ...supplier,
      createdAt: supplier.createdAt.toISOString(),
      updatedAt: supplier.updatedAt.toISOString(),
    },
    transactions: transactions.map((t) => ({
      ...t,
      createdAt: t.createdAt.toISOString(),
    })),
  };
}
