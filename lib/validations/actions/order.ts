"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAuditLog } from "@/lib/validations/actions/audit";
import { OrderStatus, PaymentStatus, PaymentMethod } from "@prisma/client";

const orderItemSchema = z.object({
  menuItemId: z.string().optional().nullable(),
  itemName: z.string().min(1, "Item name required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.number().min(0),
  notes: z.string().optional().nullable(),
});

const createOrderSchema = z.object({
  orderType: z.string().default("DINE_IN"),
  customerId: z.string().optional().nullable(),
  tableId: z.string().optional().nullable(),
  branchId: z.string().optional().nullable(),
  discount: z.number().min(0).default(0),
  tax: z.number().min(0).default(5), // 5% default tax
  gstAmount: z.number().min(0).default(0),
  notes: z.string().optional().nullable(),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.CASH),
  items: z.array(orderItemSchema).min(1, "At least one item is required in the order"),
});

export async function getOrders(
  query: string = "",
  statusFilter: string = "all",
  paymentFilter: string = "all",
  page: number = 1,
  limit: number = 10,
  sortBy: string = "createdAt-desc",
  passedRestaurant?: any
) {
  try {
    const restaurant = passedRestaurant || (await getActiveRestaurant());
    if (!restaurant) return { orders: [], total: 0, pendingCount: 0, todayRevenue: 0 };

    const skip = (page - 1) * limit;
    const where: any = { restaurantId: restaurant.id };

    if (query) {
      where.OR = [
        { orderNumber: { contains: query, mode: "insensitive" } },
        { customer: { name: { contains: query, mode: "insensitive" } } },
        { customer: { mobile: { contains: query, mode: "insensitive" } } },
      ];
    }

    if (statusFilter !== "all") {
      where.status = statusFilter;
    }

    if (paymentFilter !== "all") {
      where.paymentStatus = paymentFilter;
    }

    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "total-desc") orderBy = { totalAmount: "desc" };
    else if (sortBy === "total-asc") orderBy = { totalAmount: "asc" };

    const [orders, total, pendingCount, paidOrders] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          customer: { select: { id: true, name: true, mobile: true } },
          table: { select: { id: true, tableNumber: true, name: true } },
          branch: { select: { id: true, name: true } },
          items: true,
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
      prisma.order.count({
        where: {
          restaurantId: restaurant.id,
          status: OrderStatus.PENDING,
        },
      }),
      prisma.order.aggregate({
        where: {
          restaurantId: restaurant.id,
          paymentStatus: PaymentStatus.PAID,
        },
        _sum: { totalAmount: true },
      }),
    ]);

    const todayRevenue = paidOrders._sum.totalAmount || 0;

    return { orders, total, pendingCount, todayRevenue };
  } catch (error) {
    console.error("Failed to fetch orders:", error);
    return { orders: [], total: 0, pendingCount: 0, todayRevenue: 0 };
  }
}

export async function getOrderDetails(orderId: string) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: true,
        table: true,
        branch: true,
        restaurant: true,
        items: {
          include: {
            menuItem: true,
          },
        },
      },
    });
    return order;
  } catch (error) {
    console.error("Failed to fetch order details:", error);
    return null;
  }
}

export async function createOrder(formData: unknown) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "No active restaurant found." };

    const result = createOrderSchema.safeParse(formData);
    if (!result.success) {
      return { error: result.error.errors[0].message };
    }

    const data = result.data;

    // Calculate item subtotal
    const subtotal = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );

    // Calculate GST & Tax
    const taxRate = data.tax || 5;
    const gstRate = 2.5; // CGST + SGST (total 5% or provided rate)
    const taxAmount = (subtotal * taxRate) / 100;
    const gstAmount = (subtotal * gstRate * 2) / 100;
    const discountAmount = data.discount || 0;
    const totalAmount = Math.max(0, subtotal + taxAmount + gstAmount - discountAmount);

    const orderCount = await prisma.order.count({
      where: { restaurantId: restaurant.id },
    });
    const orderNumber = `ORD-#${1001 + orderCount}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        orderType: data.orderType,
        status: OrderStatus.PENDING,
        paymentStatus: PaymentStatus.PENDING,
        paymentMethod: data.paymentMethod,
        subtotal,
        tax: taxAmount,
        gstAmount,
        discount: discountAmount,
        totalAmount,
        notes: data.notes || null,
        customerId: data.customerId || null,
        tableId: data.tableId || null,
        branchId: data.branchId || null,
        restaurantId: restaurant.id,
        items: {
          create: data.items.map((item) => ({
            menuItemId: item.menuItemId || null,
            itemName: item.itemName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            notes: item.notes || null,
          })),
        },
      },
    });

    // Update customer analytics if linked
    if (data.customerId) {
      await prisma.customer.update({
        where: { id: data.customerId },
        data: {
          totalOrders: { increment: 1 },
          totalSpending: { increment: totalAmount },
          loyaltyPoints: { increment: Math.floor(totalAmount / 10) },
        },
      });
    }

    // Update table status to occupied if linked
    if (data.tableId) {
      await prisma.table.update({
        where: { id: data.tableId },
        data: { status: "OCCUPIED" },
      });
    }

    await createAuditLog(
      "CREATE_ORDER",
      `Generated new order ${order.orderNumber} for total $${totalAmount.toFixed(2)}`
    );

    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard");
    return { success: true, message: `Order ${order.orderNumber} created successfully!`, orderId: order.id };
  } catch (error: any) {
    console.error("Create order error:", error);
    return { error: error?.message || "Failed to create order." };
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: { table: true },
    });

    // Free table if completed or cancelled
    if ((status === OrderStatus.COMPLETED || status === OrderStatus.CANCELLED) && order.tableId) {
      await prisma.table.update({
        where: { id: order.tableId },
        data: { status: "CLEANING" },
      });
    }

    await createAuditLog(
      "UPDATE_ORDER_STATUS",
      `Order ${order.orderNumber} status changed to ${status}`
    );

    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard/tables");
    revalidatePath("/dashboard");
    return { success: true, message: `Order status updated to ${status}.` };
  } catch (error: any) {
    console.error("Update order status error:", error);
    return { error: error?.message || "Failed to update order status." };
  }
}

export async function updatePaymentStatus(orderId: string, paymentStatus: PaymentStatus, paymentMethod?: PaymentMethod) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const data: any = { paymentStatus };
    if (paymentMethod) data.paymentMethod = paymentMethod;

    const order = await prisma.order.update({
      where: { id: orderId },
      data,
    });

    await createAuditLog(
      "UPDATE_PAYMENT_STATUS",
      `Order ${order.orderNumber} payment marked as ${paymentStatus} via ${order.paymentMethod}`
    );

    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard");
    return { success: true, message: `Payment status updated to ${paymentStatus}.` };
  } catch (error: any) {
    console.error("Update payment status error:", error);
    return { error: error?.message || "Failed to update payment status." };
  }
}

export async function deleteOrder(id: string) {
  try {
    const restaurant = await getActiveRestaurant();
    if (!restaurant) return { error: "Unauthorized." };

    const order = await prisma.order.delete({
      where: { id },
      select: { orderNumber: true },
    });

    await createAuditLog(
      "DELETE_ORDER",
      `Deleted order ${order.orderNumber}`
    );

    revalidatePath("/dashboard/orders");
    revalidatePath("/dashboard");
    return { success: true, message: "Order removed." };
  } catch (error: any) {
    console.error("Delete order error:", error);
    return { error: error?.message || "Failed to delete order." };
  }
}
