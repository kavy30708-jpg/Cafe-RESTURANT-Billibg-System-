"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAuditLog } from "@/lib/validations/actions/audit";
import { InventoryStatus } from "@prisma/client";

const inventorySchema = z.object({
  name: z.string().min(2, "Item Name must be at least 2 characters"),
  category: z.string().min(2, "Category is required"),
  supplierId: z.string().optional().nullable().or(z.literal("")),
  quantity: z.number().min(0, "Quantity cannot be negative"),
  unit: z.string().min(1, "Unit is required"),
  purchasePrice: z.number().min(0, "Purchase price must be positive"),
  sellingPrice: z.number().min(0, "Selling price must be positive"),
  minStock: z.number().min(0, "Minimum stock must be non-negative"),
  currentStock: z.number().min(0, "Current stock must be non-negative"),
  expiryDate: z.string().optional().nullable(),
  status: z.nativeEnum(InventoryStatus).optional(),
});

export async function getInventoryItems(
  query: string = "",
  statusFilter: string = "all",
  categoryFilter: string = "all",
  page: number = 1,
  limit: number = 10,
  sortBy: string = "createdAt-desc",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || (await getActiveRestaurant());
    if (!restaurant) return { items: [], total: 0, lowStockCount: 0 };

    const skip = (page - 1) * limit;
    const where: any = { restaurantId: restaurant.id };

    if (query) {
      where.OR = [
        { name: { contains: query, mode: "insensitive" } },
        { category: { contains: query, mode: "insensitive" } },
        { unit: { contains: query, mode: "insensitive" } },
      ];
    }

    if (statusFilter !== "all") {
      where.status = statusFilter;
    }

    if (categoryFilter !== "all") {
      where.category = categoryFilter;
    }

    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "name-asc") orderBy = { name: "asc" };
    else if (sortBy === "name-desc") orderBy = { name: "desc" };
    else if (sortBy === "stock-asc") orderBy = { currentStock: "asc" };
    else if (sortBy === "stock-desc") orderBy = { currentStock: "desc" };

    const [items, total, lowStockCount] = await Promise.all([
      prisma.inventoryItem.findMany({
        where,
        include: {
          supplier: {
            select: { id: true, name: true, company: true },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.inventoryItem.count({ where }),
      prisma.inventoryItem.count({
        where: {
          restaurantId: restaurant.id,
          OR: [
            { status: InventoryStatus.LOW_STOCK },
            { status: InventoryStatus.OUT_OF_STOCK },
          ],
        },
      }),
    ]);

    return { items, total, lowStockCount };
  } catch (error) {
    console.error("Failed to fetch inventory items:", error);
    return { items: [], total: 0, lowStockCount: 0 };
  }
}

export async function createInventoryItem(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = inventorySchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    
    // Auto-calculate status based on stock levels if not explicitly provided
    let status = data.status;
    if (!status) {
      if (data.currentStock <= 0) status = InventoryStatus.OUT_OF_STOCK;
      else if (data.currentStock <= data.minStock) status = InventoryStatus.LOW_STOCK;
      else status = InventoryStatus.IN_STOCK;
    }

    const item = await prisma.inventoryItem.create({
      data: {
        name: data.name,
        category: data.category,
        supplierId: data.supplierId || null,
        quantity: data.quantity,
        unit: data.unit,
        purchasePrice: data.purchasePrice,
        sellingPrice: data.sellingPrice,
        minStock: data.minStock,
        currentStock: data.currentStock,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
        status,
        restaurantId: restaurant.id,
      },
    });

    await createAuditLog(
      "CREATE_INVENTORY",
      `Added inventory item "${item.name}" (${item.quantity} ${item.unit})`
    );

    revalidatePath("/dashboard/inventory");
    revalidatePath("/dashboard");
    return { success: true, message: "Inventory item created successfully." };
  } catch (error: any) {
    console.error("Create inventory error:", error);
    return { error: error?.message || "Failed to create inventory item." };
  }
}

export async function updateInventoryItem(id: string, formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = inventorySchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    let status = data.status;
    if (!status) {
      if (data.currentStock <= 0) status = InventoryStatus.OUT_OF_STOCK;
      else if (data.currentStock <= data.minStock) status = InventoryStatus.LOW_STOCK;
      else status = InventoryStatus.IN_STOCK;
    }

    const item = await prisma.inventoryItem.update({
      where: { id },
      data: {
        name: data.name,
        category: data.category,
        supplierId: data.supplierId || null,
        quantity: data.quantity,
        unit: data.unit,
        purchasePrice: data.purchasePrice,
        sellingPrice: data.sellingPrice,
        minStock: data.minStock,
        currentStock: data.currentStock,
        expiryDate: data.expiryDate ? new Date(data.expiryDate) : null,
        status,
      },
    });

    await createAuditLog(
      "UPDATE_INVENTORY",
      `Updated inventory item "${item.name}"`
    );

    revalidatePath("/dashboard/inventory");
    revalidatePath("/dashboard");
    return { success: true, message: "Inventory item updated successfully." };
  } catch (error: any) {
    console.error("Update inventory error:", error);
    return { error: error?.message || "Failed to update inventory item." };
  }
}

export async function deleteInventoryItem(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const item = await prisma.inventoryItem.delete({
      where: { id },
      select: { name: true },
    });

    await createAuditLog(
      "DELETE_INVENTORY",
      `Deleted inventory item "${item.name}"`
    );

    revalidatePath("/dashboard/inventory");
    revalidatePath("/dashboard");
    return { success: true, message: "Inventory item deleted." };
  } catch (error: any) {
    console.error("Delete inventory error:", error);
    return { error: error?.message || "Failed to delete inventory item." };
  }
}
