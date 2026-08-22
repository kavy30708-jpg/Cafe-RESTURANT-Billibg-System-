"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAuditLog } from "@/lib/validations/actions/audit";

const customerSchema = z.object({
  name: z.string().min(2, "Customer Name must be at least 2 characters"),
  mobile: z.string().min(6, "Mobile number must be valid"),
  email: z.string().email("Invalid email").optional().nullable().or(z.literal("")),
  address: z.string().optional().nullable(),
  loyaltyPoints: z.number().min(0).optional(),
});

export async function getCustomers(
  query: string = "",
  page: number = 1,
  limit: number = 10,
  sortBy: string = "totalSpending-desc",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || (await getActiveRestaurant());
    if (!restaurant) return { customers: [], total: 0 };

    const skip = (page - 1) * limit;
    const where: any = { restaurantId: restaurant.id };

    if (query) {
      where.OR = [
        { name: { contains: query, mode: "insensitive" } },
        { mobile: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ];
    }

    let orderBy: any = { totalSpending: "desc" };
    if (sortBy === "name-asc") orderBy = { name: "asc" };
    else if (sortBy === "orders-desc") orderBy = { totalOrders: "desc" };
    else if (sortBy === "points-desc") orderBy = { loyaltyPoints: "desc" };
    else if (sortBy === "createdAt-desc") orderBy = { createdAt: "desc" };

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      prisma.customer.count({ where }),
    ]);

    return { customers, total };
  } catch (error) {
    console.error("Failed to fetch customers:", error);
    return { customers: [], total: 0 };
  }
}

export async function getCustomerOrderHistory(customerId: string) {
  try {
    const orders = await prisma.order.findMany({
      where: { customerId },
      include: {
        items: true,
        table: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return orders;
  } catch (error) {
    console.error("Failed to fetch customer order history:", error);
    return [];
  }
}

export async function createCustomer(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = customerSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    const customer = await prisma.customer.create({
      data: {
        name: data.name,
        mobile: data.mobile,
        email: data.email || null,
        address: data.address || null,
        loyaltyPoints: data.loyaltyPoints || 0,
        restaurantId: restaurant.id,
      },
    });

    await createAuditLog(
      "CREATE_CUSTOMER",
      `Registered customer "${customer.name}" (${customer.mobile})`
    );

    revalidatePath("/dashboard/customers");
    return { success: true, message: "Customer added successfully." };
  } catch (error: any) {
    console.error("Create customer error:", error);
    return { error: error?.message || "Failed to add customer." };
  }
}

export async function updateCustomer(id: string, formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = customerSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;
    const customer = await prisma.customer.update({
      where: { id },
      data: {
        name: data.name,
        mobile: data.mobile,
        email: data.email || null,
        address: data.address || null,
        loyaltyPoints: data.loyaltyPoints !== undefined ? data.loyaltyPoints : undefined,
      },
    });

    await createAuditLog(
      "UPDATE_CUSTOMER",
      `Updated profile for "${customer.name}"`
    );

    revalidatePath("/dashboard/customers");
    return { success: true, message: "Customer profile updated." };
  } catch (error: any) {
    console.error("Update customer error:", error);
    return { error: error?.message || "Failed to update customer." };
  }
}

export async function deleteCustomer(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const customer = await prisma.customer.delete({
      where: { id },
      select: { name: true },
    });

    await createAuditLog(
      "DELETE_CUSTOMER",
      `Deleted customer record for "${customer.name}"`
    );

    revalidatePath("/dashboard/customers");
    return { success: true, message: "Customer removed." };
  } catch (error: any) {
    console.error("Delete customer error:", error);
    return { error: error?.message || "Failed to delete customer." };
  }
}
