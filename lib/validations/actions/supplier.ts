"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAuditLog } from "@/lib/validations/actions/audit";

const supplierSchema = z.object({
  name: z.string().min(2, "Supplier Name must be at least 2 characters"),
  company: z.string().min(2, "Company Name is required"),
  mobile: z.string().min(6, "Mobile number must be valid"),
  email: z.string().email("Invalid email").optional().nullable().or(z.literal("")),
  gstNumber: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  status: z.string().default("ACTIVE"),
});

export async function getSuppliers(
  query: string = "",
  statusFilter: string = "all",
  page: number = 1,
  limit: number = 10,
  sortBy: string = "createdAt-desc",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || (await getActiveRestaurant());
    if (!restaurant) return { suppliers: [], total: 0 };

    const skip = (page - 1) * limit;
    const where: any = { restaurantId: restaurant.id };

    if (query) {
      where.OR = [
        { name: { contains: query, mode: "insensitive" } },
        { company: { contains: query, mode: "insensitive" } },
        { mobile: { contains: query, mode: "insensitive" } },
        { city: { contains: query, mode: "insensitive" } },
      ];
    }

    if (statusFilter !== "all") {
      where.status = statusFilter;
    }

    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "name-asc") orderBy = { name: "asc" };
    else if (sortBy === "company-asc") orderBy = { company: "asc" };

    const [suppliers, total] = await Promise.all([
      prisma.supplier.findMany({
        where,
        include: {
          _count: {
            select: { inventoryItems: true },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.supplier.count({ where }),
    ]);

    return { suppliers, total };
  } catch (error) {
    console.error("Failed to fetch suppliers:", error);
    return { suppliers: [], total: 0 };
  }
}

export async function createSupplier(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = supplierSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    const supplier = await prisma.supplier.create({
      data: {
        name: data.name,
        company: data.company,
        mobile: data.mobile,
        email: data.email || null,
        gstNumber: data.gstNumber || null,
        address: data.address || null,
        city: data.city || null,
        status: data.status,
        restaurantId: restaurant.id,
      },
    });

    await createAuditLog(
      "CREATE_SUPPLIER",
      `Added supplier "${supplier.name}" (${supplier.company})`
    );

    revalidatePath("/dashboard/suppliers");
    return { success: true, message: "Supplier registered successfully." };
  } catch (error: any) {
    console.error("Create supplier error:", error);
    return { error: error?.message || "Failed to create supplier." };
  }
}

export async function updateSupplier(id: string, formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = supplierSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    const supplier = await prisma.supplier.update({
      where: { id },
      data: {
        name: data.name,
        company: data.company,
        mobile: data.mobile,
        email: data.email || null,
        gstNumber: data.gstNumber || null,
        address: data.address || null,
        city: data.city || null,
        status: data.status,
      },
    });

    await createAuditLog(
      "UPDATE_SUPPLIER",
      `Updated supplier "${supplier.name}"`
    );

    revalidatePath("/dashboard/suppliers");
    return { success: true, message: "Supplier updated successfully." };
  } catch (error: any) {
    console.error("Update supplier error:", error);
    return { error: error?.message || "Failed to update supplier." };
  }
}

export async function deleteSupplier(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const supplier = await prisma.supplier.delete({
      where: { id },
      select: { name: true },
    });

    await createAuditLog(
      "DELETE_SUPPLIER",
      `Deleted supplier "${supplier.name}"`
    );

    revalidatePath("/dashboard/suppliers");
    return { success: true, message: "Supplier removed." };
  } catch (error: any) {
    console.error("Delete supplier error:", error);
    return { error: error?.message || "Failed to delete supplier." };
  }
}
