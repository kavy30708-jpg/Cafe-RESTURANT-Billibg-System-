"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAuditLog } from "@/lib/validations/actions/audit";
import { TableStatus } from "@prisma/client";

const tableSchema = z.object({
  tableNumber: z.string().min(1, "Table Number is required"),
  name: z.string().optional().nullable(),
  capacity: z.number().min(1, "Capacity must be at least 1 person"),
  branchId: z.string().optional().nullable().or(z.literal("")),
  status: z.nativeEnum(TableStatus).default(TableStatus.AVAILABLE),
});

export async function getTables(
  statusFilter: string = "all",
  branchFilter: string = "all",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || (await getActiveRestaurant());
    if (!restaurant) return [];

    const where: any = { restaurantId: restaurant.id };

    if (statusFilter !== "all") {
      where.status = statusFilter;
    }

    if (branchFilter !== "all") {
      where.branchId = branchFilter;
    }

    const tables = await prisma.table.findMany({
      where,
      include: {
        branch: { select: { id: true, name: true } },
        _count: {
          select: { orders: true, reservations: true },
        },
      },
      orderBy: { tableNumber: "asc" },
    });

    return tables;
  } catch (error) {
    console.error("Failed to fetch tables:", error);
    return [];
  }
}

export async function createTable(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = tableSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    const qrCode = `https://restromind.ai/dinein?rest=${restaurant.id}&table=${encodeURIComponent(data.tableNumber)}`;

    const table = await prisma.table.create({
      data: {
        tableNumber: data.tableNumber,
        name: data.name || `Table ${data.tableNumber}`,
        capacity: data.capacity,
        qrCode,
        status: data.status,
        branchId: data.branchId || null,
        restaurantId: restaurant.id,
      },
    });

    await createAuditLog(
      "CREATE_TABLE",
      `Added dining table "${table.name}" (Capacity: ${table.capacity})`
    );

    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard");
    return { success: true, message: "Table created successfully." };
  } catch (error: any) {
    console.error("Create table error:", error);
    return { error: error?.message || "Failed to create table." };
  }
}

export async function updateTable(id: string, formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = tableSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    const table = await prisma.table.update({
      where: { id },
      data: {
        tableNumber: data.tableNumber,
        name: data.name || `Table ${data.tableNumber}`,
        capacity: data.capacity,
        status: data.status,
        branchId: data.branchId || null,
      },
    });

    await createAuditLog(
      "UPDATE_TABLE",
      `Updated details for table "${table.name}"`
    );

    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard");
    return { success: true, message: "Table updated successfully." };
  } catch (error: any) {
    console.error("Update table error:", error);
    return { error: error?.message || "Failed to update table." };
  }
}

export async function updateTableStatus(id: string, status: TableStatus) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const table = await prisma.table.update({
      where: { id },
      data: { status },
    });

    await createAuditLog(
      "UPDATE_TABLE_STATUS",
      `Table "${table.name}" status changed to ${status}`
    );

    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard");
    return { success: true, message: `Table status changed to ${status}.` };
  } catch (error: any) {
    console.error("Update table status error:", error);
    return { error: error?.message || "Failed to change table status." };
  }
}

export async function deleteTable(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const table = await prisma.table.delete({
      where: { id },
      select: { name: true },
    });

    await createAuditLog(
      "DELETE_TABLE",
      `Deleted table "${table.name}"`
    );

    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard");
    return { success: true, message: "Table deleted." };
  } catch (error: any) {
    console.error("Delete table error:", error);
    return { error: error?.message || "Failed to delete table." };
  }
}
