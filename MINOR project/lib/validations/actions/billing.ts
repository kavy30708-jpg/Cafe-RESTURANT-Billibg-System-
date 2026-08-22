"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { revalidatePath } from "next/cache";

export async function getBillingInitialData() {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    throw new Error("Unauthorized access or active restaurant not found.");
  }

  const [branches, categories, menuItems] = await Promise.all([
    prisma.branch.findMany({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.menuItem.findMany({
      where: { restaurantId: restaurant.id, isAvailable: true },
      select: {
        id: true,
        name: true,
        price: true,
        isVeg: true,
        categoryId: true,
        category: { select: { id: true, name: true } },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    restaurant: {
      id: restaurant.id,
      name: restaurant.name,
      gstNumber: restaurant.gstNumber,
    },
    branches,
    categories,
    menuItems,
  };
}

export async function getTodaySalesSummaryAction(branchId: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant || !branchId) {
    return {
      todaySales: 0,
      todayBillsCount: 0,
      upiSales: 0,
      cashSales: 0,
      cardSales: 0,
      upiPercent: 0,
      cashPercent: 0,
      cardPercent: 0,
    };
  }

  // Calculate today's start and end timestamps in local time
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  // Group by paymentMethod directly inside PostgreSQL for ultra-fast aggregation
  const groupedSales = await prisma.order.groupBy({
    by: ["paymentMethod"],
    where: {
      restaurantId: restaurant.id,
      branchId: branchId,
      status: { in: ["PAID", "COMPLETED"] },
      OR: [
        { paidAt: { gte: startOfToday, lte: endOfToday } },
        { paidAt: null, updatedAt: { gte: startOfToday, lte: endOfToday } },
      ],
    },
    _sum: { totalAmount: true },
    _count: { id: true },
  });

  let todaySales = 0;
  let todayBillsCount = 0;
  let upiSales = 0;
  let cashSales = 0;
  let cardSales = 0;

  for (const group of groupedSales) {
    const amt = group._sum.totalAmount || 0;
    const cnt = group._count.id || 0;
    todaySales += amt;
    todayBillsCount += cnt;

    const method = (group.paymentMethod || "").toUpperCase();
    if (method === "UPI") {
      upiSales += amt;
    } else if (method === "CARD") {
      cardSales += amt;
    } else {
      cashSales += amt;
    }
  }

  const upiPercent = todaySales > 0 ? Math.round((upiSales / todaySales) * 100) : 0;
  const cashPercent = todaySales > 0 ? Math.round((cashSales / todaySales) * 100) : 0;
  const cardPercent = todaySales > 0 ? Math.round((cardSales / todaySales) * 100) : 0;

  return {
    todaySales,
    todayBillsCount,
    upiSales,
    cashSales,
    cardSales,
    upiPercent,
    cashPercent,
    cardPercent,
  };
}

export async function getBranchTablesWithLiveStatusAction(branchId: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant || !branchId) return [];

  const [tables, activeOrders] = await Promise.all([
    prisma.diningTable.findMany({
      where: { restaurantId: restaurant.id, branchId, isActive: true },
      select: { id: true, tableNumber: true },
      orderBy: { tableNumber: "asc" },
    }),
    prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        branchId,
        tableId: { not: null },
        status: {
          notIn: ["PAID", "COMPLETED", "CANCELLED"],
        },
      },
      select: {
        id: true,
        orderNumber: true,
        tableId: true,
        customerName: true,
        customerPhone: true,
        status: true,
        subtotal: true,
        taxAmount: true,
        discountAmount: true,
        totalAmount: true,
        createdAt: true,
        items: {
          select: {
            id: true,
            menuItemId: true,
            name: true,
            price: true,
            quantity: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return tables.map((t) => {
    const activeOrder = activeOrders.find((o) => o.tableId === t.id);

    let liveStatus: "FREE" | "NEW_ORDER" | "BILL_PENDING" = "FREE";
    if (activeOrder) {
      if (activeOrder.status === "PENDING" || activeOrder.status === "CONFIRMED") {
        liveStatus = "NEW_ORDER";
      } else {
        liveStatus = "BILL_PENDING";
      }
    }

    return {
      tableId: t.id,
      tableNumber: t.tableNumber,
      liveStatus,
      activeOrder: activeOrder
        ? {
            id: activeOrder.id,
            orderNumber: activeOrder.orderNumber,
            customerName: activeOrder.customerName || "Customer",
            customerPhone: activeOrder.customerPhone,
            status: activeOrder.status,
            subtotal: activeOrder.subtotal || 0,
            taxAmount: activeOrder.taxAmount || 0,
            discountAmount: activeOrder.discountAmount || 0,
            totalAmount: activeOrder.totalAmount,
            createdAt: activeOrder.createdAt.toISOString(),
            items: activeOrder.items,
          }
        : null,
    };
  });
}

import { processAutomaticStockDeduction } from "@/app/dashboard/stock/actions/integration";

export async function updateTableOrderStatusAction(orderId: string, status: any) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    return { error: "Unauthorized access." };
  }

  const updated = await prisma.order.update({
    where: { id: orderId },
    data: { status },
    select: { status: true },
  });

  if (updated.status === "CONFIRMED" || updated.status === "PREPARING") {
    try {
      await processAutomaticStockDeduction(orderId);
    } catch (err) {
      console.error("Auto stock deduction error:", err);
    }
  }

  revalidatePath("/dashboard/billing");
  return { success: true, status: updated.status };
}

export async function confirmTablePaymentAction(params: {
  orderId: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paymentMethod: string;
}) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    return { error: "Unauthorized access." };
  }

  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    select: {
      id: true,
      orderNumber: true,
      tableNumber: true,
      customerName: true,
      customerPhone: true,
      branch: { select: { name: true } },
      items: { select: { id: true, name: true, price: true, quantity: true } },
    },
  });

  if (!order) {
    return { error: "Order not found." };
  }

  const paidOrder = await prisma.order.update({
    where: { id: params.orderId },
    data: {
      status: "PAID",
      subtotal: params.subtotal,
      taxAmount: params.taxAmount,
      discountAmount: params.discountAmount,
      totalAmount: params.totalAmount,
      paymentMethod: params.paymentMethod,
      paidAt: new Date(),
    },
    select: {
      orderNumber: true,
      totalAmount: true,
      paymentMethod: true,
      paidAt: true,
    },
  });

  revalidatePath("/dashboard/billing");
  return {
    success: true,
    invoiceNumber: paidOrder.orderNumber,
    tableNumber: order.tableNumber || "T-01",
    restaurantName: restaurant.name,
    branchName: order.branch.name,
    gstNumber: restaurant.gstNumber || "GSTIN29ABCDE1234F1Z5",
    totalAmount: paidOrder.totalAmount,
    paymentMethod: paidOrder.paymentMethod,
    paidAt: paidOrder.paidAt?.toISOString(),
    items: order.items,
    customerName: order.customerName || "Dine-in Customer",
    customerPhone: order.customerPhone,
  };
}

export async function getPastInvoicesAction(branchId?: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) return [];

  const orders = await prisma.order.findMany({
    where: {
      restaurantId: restaurant.id,
      ...(branchId ? { branchId } : {}),
      status: { in: ["PAID", "COMPLETED"] },
    },
    select: {
      id: true,
      orderNumber: true,
      tableNumber: true,
      customerName: true,
      customerPhone: true,
      totalAmount: true,
      paymentMethod: true,
      paidAt: true,
      createdAt: true,
      branch: { select: { name: true } },
      items: { select: { id: true, name: true, price: true, quantity: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });

  return orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    tableNumber: o.tableNumber,
    customerName: o.customerName || "Walk-in Customer",
    customerPhone: o.customerPhone,
    totalAmount: o.totalAmount,
    paymentMethod: o.paymentMethod || "PAID",
    createdAt: (o.paidAt || o.createdAt).toISOString(),
    items: o.items,
    branchName: o.branch?.name || "Main Branch",
  }));
}
