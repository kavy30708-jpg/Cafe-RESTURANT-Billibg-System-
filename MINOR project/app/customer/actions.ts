"use server";

import { prisma } from "@/lib/prisma";
import { verifyQRToken } from "@/lib/customer-qr";
import {
  setCustomerTableSession,
  getCustomerTableSession,
  createGuestCustomerSession,
  setCustomerAuthSession,
  getCustomerAuthSession,
  clearCustomerAuthSession,
} from "@/lib/customer-session";
import { redirect } from "next/navigation";

export async function validateAndSetCustomerSessionAction(params: {
  restaurantId: string;
  branchId: string;
  tableId: string;
  tableNumber: string;
  token: string;
  customerEmail?: string;
  customerName?: string;
  customerMobile?: string;
}) {
  const { restaurantId, branchId, tableId, tableNumber, token } = params;

  if (!token) {
    return { error: "Invalid QR code scan: missing security token." };
  }

  // 1. Validate signature & payload integrity (Server Action context)
  const payload = verifyQRToken(token);
  if (
    !payload ||
    payload.restaurantId !== restaurantId ||
    payload.branchId !== branchId ||
    payload.tableId !== tableId
  ) {
    return { error: "Security check failed: Invalid or tampered table QR token." };
  }

  // 2. Query DB concurrently with slim select projections to verify restaurant, branch and table exist & are active
  const [restaurant, branch, table] = await Promise.all([
    prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { id: true, name: true },
    }),
    prisma.branch.findFirst({
      where: { id: branchId, restaurantId, isActive: true },
      select: { id: true, name: true },
    }),
    prisma.diningTable.findFirst({
      where: { id: tableId, branchId, restaurantId, isActive: true },
      select: { id: true, tableNumber: true },
    }),
  ]);

  if (!restaurant) {
    return { error: "Restaurant not found or no longer active." };
  }

  if (!branch) {
    return { error: "Branch not found or inactive." };
  }

  if (!table) {
    return { error: "Dining table not found or inactive." };
  }

  // 3. Store verified table details in customer session cookies
  await setCustomerTableSession({
    restaurantId: restaurant.id,
    branchId: branch.id,
    tableId: table.id,
    tableNumber: table.tableNumber,
  });

  // 4. Create or update customer auth session
  if (params.customerName || params.customerEmail || params.customerMobile) {
    const customerId = `cust-${crypto.randomUUID()}`;
    await setCustomerAuthSession({
      customerId,
      customerName: params.customerName || params.customerEmail?.split("@")[0] || "Customer",
      customerPhone: params.customerMobile,
      email: params.customerEmail,
      isGuest: false,
    });
  } else {
    await createGuestCustomerSession();
  }

  return {
    success: true,
    restaurantName: restaurant.name,
    branchName: branch.name,
    tableNumber: table.tableNumber,
  };
}

export async function continueAsCustomerAction(params?: {
  restaurantId?: string;
  branchId?: string;
  tableId?: string;
  tableNumber?: string;
  token?: string;
  customerName?: string;
  customerMobile?: string;
}) {
  const name = params?.customerName?.trim();
  let mobile = params?.customerMobile?.trim().replace(/\D/g, "");
  if (mobile && mobile.length > 10) {
    mobile = mobile.slice(-10);
  }

  if (params?.token && params?.restaurantId && params?.branchId && params?.tableId && params?.tableNumber) {
    return await validateAndSetCustomerSessionAction({
      restaurantId: params.restaurantId,
      branchId: params.branchId,
      tableId: params.tableId,
      tableNumber: params.tableNumber,
      token: params.token,
      customerName: name,
      customerMobile: mobile,
    });
  }

  const tableSession = await getCustomerTableSession();
  if (!tableSession) {
    return { error: "No table session found. Please re-scan your table QR code." };
  }

  if (name && mobile) {
    await setCustomerAuthSession({
      customerId: `cust-${crypto.randomUUID()}`,
      customerName: name,
      customerPhone: mobile,
      isGuest: false,
    });
  } else {
    await createGuestCustomerSession();
  }

  return { success: true };
}

export async function getCustomerDashboardData() {
  const tableSession = await getCustomerTableSession();
  if (!tableSession) {
    return null;
  }

  const [restaurant, branch, categories, authSession] = await Promise.all([
    prisma.restaurant.findUnique({
      where: { id: tableSession.restaurantId },
      select: { id: true, name: true, logoUrl: true, description: true, currency: true },
    }),
    prisma.branch.findUnique({
      where: { id: tableSession.branchId },
      select: { id: true, name: true, phone: true, address: true },
    }),
    prisma.category.findMany({
      where: { restaurantId: tableSession.restaurantId, isActive: true },
      select: {
        id: true,
        name: true,
        description: true,
        menuItems: {
          where: { isAvailable: true },
          select: {
            id: true,
            name: true,
            description: true,
            imageUrl: true,
            price: true,
            isVeg: true,
            isFeatured: true,
            categoryId: true,
          },
        },
      },
      orderBy: { name: "asc" },
    }),
    getCustomerAuthSession(),
  ]);

  if (!restaurant) return null;

  const allMenuItems = categories.flatMap((cat) =>
    cat.menuItems.map((item) => ({
      ...item,
      category: { id: cat.id, name: cat.name },
    }))
  );

  return {
    restaurant,
    branch,
    categories,
    allMenuItems,
    tableNumber: tableSession.tableNumber,
    customerName: authSession?.customerName || "Customer",
    customerPhone: authSession?.customerPhone || "",
    isGuest: authSession?.isGuest ?? true,
  };
}

export async function placeCustomerOrderAction(
  items: { menuItemId: string; quantity: number }[],
  customerInfo?: { name?: string; mobile?: string }
) {
  const tableSession = await getCustomerTableSession();
  if (!tableSession) {
    return { error: "Table session expired or missing. Please re-scan table QR." };
  }

  const authSession = await getCustomerAuthSession();

  let customerName = customerInfo?.name?.trim() || authSession?.customerName;
  let customerPhone = customerInfo?.mobile?.trim().replace(/\D/g, "") || authSession?.customerPhone;

  if (customerPhone && customerPhone.length > 10) {
    customerPhone = customerPhone.slice(-10);
  }

  if (!customerName || customerName === "Guest Customer") {
    customerName = authSession?.customerName || "Customer";
  }

  const customerId = authSession?.customerId || `cust-${crypto.randomUUID()}`;

  // Maintain saved customer details in session
  await setCustomerAuthSession({
    customerId,
    customerName,
    customerPhone,
    isGuest: false,
  });

  if (!items || items.length === 0) {
    return { error: "Your cart is empty. Please add items before placing an order." };
  }

  // Calculate order items & total amount safely from DB prices
  const itemIds = items.map((i) => i.menuItemId);
  const dbMenuItems = await prisma.menuItem.findMany({
    where: { id: { in: itemIds }, restaurantId: tableSession.restaurantId },
  });

  let totalAmount = 0;
  const orderItemsData: { menuItemId: string; name: string; price: number; quantity: number }[] = [];

  for (const item of items) {
    const dbItem = dbMenuItems.find((m) => m.id === item.menuItemId);
    if (!dbItem) continue;
    const price = dbItem.price;
    const itemTotal = price * item.quantity;
    totalAmount += itemTotal;

    orderItemsData.push({
      menuItemId: dbItem.id,
      name: dbItem.name,
      price: price,
      quantity: item.quantity,
    });
  }

  if (orderItemsData.length === 0) {
    return { error: "Invalid items selected." };
  }

  // Check if an active unpaid order already exists for this table
  const existingActiveOrder = await prisma.order.findFirst({
    where: {
      restaurantId: tableSession.restaurantId,
      branchId: tableSession.branchId,
      tableId: tableSession.tableId,
      status: {
        notIn: ["PAID", "COMPLETED", "CANCELLED"],
      },
    },
    include: {
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });

  if (existingActiveOrder) {
    // Append items to existing running table order
    const updatedTotal = (existingActiveOrder.totalAmount || 0) + totalAmount;

    for (const item of orderItemsData) {
      await prisma.orderItem.create({
        data: {
          orderId: existingActiveOrder.id,
          menuItemId: item.menuItemId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        },
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: existingActiveOrder.id },
      data: {
        customerName,
        customerPhone,
        totalAmount: updatedTotal,
        status: "PENDING", // Triggers NEW ORDER alert for table update
        updatedAt: new Date(),
      },
      include: {
        items: true,
      },
    });

    return {
      success: true,
      orderId: updatedOrder.id,
      orderNumber: updatedOrder.orderNumber,
      tableNumber: tableSession.tableNumber,
      totalAmount: updatedOrder.totalAmount,
      customerName,
      customerPhone,
    };
  }

  // Otherwise, create a new active order for the table
  const orderNumber = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      restaurantId: tableSession.restaurantId,
      branchId: tableSession.branchId,
      tableId: tableSession.tableId,
      tableNumber: tableSession.tableNumber,
      customerId,
      customerName,
      customerPhone,
      status: "PENDING",
      totalAmount,
      items: {
        create: orderItemsData,
      },
    },
    include: {
      items: true,
    },
  });

  return {
    success: true,
    orderId: order.id,
    orderNumber: order.orderNumber,
    tableNumber: tableSession.tableNumber,
    totalAmount: order.totalAmount,
    customerName,
    customerPhone,
  };
}

export async function getCustomerOrdersAction() {
  const tableSession = await getCustomerTableSession();
  const authSession = await getCustomerAuthSession();

  if (!tableSession) return [];

  const customerId = authSession?.customerId;

  const orders = await prisma.order.findMany({
    where: {
      restaurantId: tableSession.restaurantId,
      branchId: tableSession.branchId,
      tableId: tableSession.tableId,
      ...(customerId ? { customerId } : {}),
    },
    include: {
      items: true,
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return orders;
}

export async function customerLogoutAction() {
  await clearCustomerAuthSession();
  redirect("/customer/login");
}
