"use server";

import { prisma } from "@/lib/prisma";

export async function getLatestRestaurantOrdersAction(restaurantId: string) {
  if (!restaurantId) return [];

  try {
    const orders = await prisma.order.findMany({
      where: { restaurantId },
      select: {
        id: true,
        orderNumber: true,
        restaurantId: true,
        branchId: true,
        tableId: true,
        tableNumber: true,
        customerId: true,
        customerName: true,
        customerPhone: true,
        status: true,
        totalAmount: true,
        createdAt: true,
        branch: {
          select: {
            name: true,
          },
        },
        items: {
          select: {
            id: true,
            name: true,
            price: true,
            quantity: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    return orders.map((ord) => ({
      id: ord.id,
      orderNumber: ord.orderNumber,
      restaurantId: ord.restaurantId,
      branchId: ord.branchId,
      branchName: ord.branch?.name || "Main Branch",
      tableId: ord.tableId,
      tableNumber: ord.tableNumber || "Takeaway",
      customerId: ord.customerId,
      customerName: ord.customerName || "Customer",
      customerPhone: ord.customerPhone,
      status: ord.status,
      totalAmount: ord.totalAmount,
      createdAt: ord.createdAt.toISOString(),
      items: ord.items,
    }));
  } catch (error) {
    console.error("Error in getLatestRestaurantOrdersAction:", error);
    return [];
  }
}
