"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";

export async function getAIAssistantDataAction(branchId?: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    throw new Error("Unauthorized access or restaurant not found.");
  }

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
  const endOfYesterday = new Date(startOfToday.getTime() - 1);

  const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const branchFilter = branchId && branchId !== "ALL" ? { branchId } : {};

  // Execute server-side aggregation queries in parallel
  const [
    todayOrders,
    yesterdayOrders,
    weekOrders,
    monthOrders,
    allCompletedOrders,
    tables,
    categories,
    menuItems,
  ] = await Promise.all([
    prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        ...branchFilter,
        status: { in: ["PAID", "COMPLETED"] },
        OR: [
          { paidAt: { gte: startOfToday, lte: endOfToday } },
          { paidAt: null, updatedAt: { gte: startOfToday, lte: endOfToday } },
        ],
      },
      select: {
        id: true,
        orderNumber: true,
        tableNumber: true,
        customerName: true,
        customerPhone: true,
        totalAmount: true,
        paymentMethod: true,
        createdAt: true,
        paidAt: true,
        items: { select: { name: true, price: true, quantity: true } },
      },
    }),
    prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        ...branchFilter,
        status: { in: ["PAID", "COMPLETED"] },
        OR: [
          { paidAt: { gte: startOfYesterday, lte: endOfYesterday } },
          { paidAt: null, updatedAt: { gte: startOfYesterday, lte: endOfYesterday } },
        ],
      },
      select: { totalAmount: true },
    }),
    prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        ...branchFilter,
        status: { in: ["PAID", "COMPLETED"] },
        createdAt: { gte: startOfWeek },
      },
      select: { totalAmount: true, createdAt: true, tableNumber: true },
    }),
    prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        ...branchFilter,
        status: { in: ["PAID", "COMPLETED"] },
        createdAt: { gte: startOfMonth },
      },
      select: { totalAmount: true },
    }),
    prisma.order.findMany({
      where: {
        restaurantId: restaurant.id,
        ...branchFilter,
        status: { in: ["PAID", "COMPLETED"] },
      },
      select: {
        id: true,
        tableNumber: true,
        customerName: true,
        customerPhone: true,
        totalAmount: true,
        items: { select: { menuItemId: true, name: true, price: true, quantity: true } },
      },
      take: 200,
    }),
    prisma.diningTable.findMany({
      where: { restaurantId: restaurant.id, ...(branchId && branchId !== "ALL" ? { branchId } : {}), isActive: true },
      select: { id: true, tableNumber: true },
    }),
    prisma.category.findMany({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true, name: true },
    }),
    prisma.menuItem.findMany({
      where: { restaurantId: restaurant.id, isAvailable: true },
      select: { id: true, name: true, price: true, categoryId: true },
    }),
  ]);

  // 1. Sales Calculations
  const todaySales = todayOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const todayBillsCount = todayOrders.length;
  const avgBillValue = todayBillsCount > 0 ? Math.round(todaySales / todayBillsCount) : 0;

  const yesterdaySales = yesterdayOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const weekSales = weekOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const monthSales = monthOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const salesGrowthVsYesterday =
    yesterdaySales > 0 ? Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 100) : 0;

  // 2. Payment Breakdown
  let upiSales = 0;
  let cashSales = 0;
  let cardSales = 0;

  for (const o of todayOrders) {
    const amt = o.totalAmount || 0;
    const method = (o.paymentMethod || "").toUpperCase();
    if (method === "UPI") upiSales += amt;
    else if (method === "CARD") cardSales += amt;
    else cashSales += amt;
  }

  const upiPercent = todaySales > 0 ? Math.round((upiSales / todaySales) * 100) : 0;
  const cashPercent = todaySales > 0 ? Math.round((cashSales / todaySales) * 100) : 0;
  const cardPercent = todaySales > 0 ? Math.round((cardSales / todaySales) * 100) : 0;

  // 3. Menu Intelligence Aggregation
  const itemSalesMap: Record<string, { name: string; quantity: number; revenue: number }> = {};
  for (const ord of allCompletedOrders) {
    for (const it of ord.items) {
      if (!itemSalesMap[it.name]) {
        itemSalesMap[it.name] = { name: it.name, quantity: 0, revenue: 0 };
      }
      itemSalesMap[it.name].quantity += it.quantity;
      itemSalesMap[it.name].revenue += it.price * it.quantity;
    }
  }

  const sortedByQty = Object.values(itemSalesMap).sort((a, b) => b.quantity - a.quantity);
  const sortedByRevenue = Object.values(itemSalesMap).sort((a, b) => b.revenue - a.revenue);

  const bestSellingItems = sortedByQty.slice(0, 5);
  const highestRevenueItems = sortedByRevenue.slice(0, 5);

  const orderedNames = new Set(Object.keys(itemSalesMap));
  const rarelyOrderedItems = menuItems.filter((m) => !orderedNames.has(m.name)).slice(0, 5);

  // 4. Customer Analysis Aggregation
  const customerMap: Record<string, { name: string; phone?: string | null; count: number; totalSpend: number }> = {};
  for (const ord of allCompletedOrders) {
    if (ord.customerName) {
      const key = ord.customerPhone || ord.customerName;
      if (!customerMap[key]) {
        customerMap[key] = { name: ord.customerName, phone: ord.customerPhone, count: 0, totalSpend: 0 };
      }
      customerMap[key].count += 1;
      customerMap[key].totalSpend += ord.totalAmount || 0;
    }
  }

  const topCustomers = Object.values(customerMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const totalUniqueCustomers = Object.keys(customerMap).length;
  const repeatCustomersCount = Object.values(customerMap).filter((c) => c.count > 1).length;
  const repeatRate = totalUniqueCustomers > 0 ? Math.round((repeatCustomersCount / totalUniqueCustomers) * 100) : 0;

  // 5. Table Intelligence Aggregation
  const tableRevenueMap: Record<string, { tableNumber: string; count: number; revenue: number }> = {};
  for (const ord of allCompletedOrders) {
    if (ord.tableNumber) {
      if (!tableRevenueMap[ord.tableNumber]) {
        tableRevenueMap[ord.tableNumber] = { tableNumber: ord.tableNumber, count: 0, revenue: 0 };
      }
      tableRevenueMap[ord.tableNumber].count += 1;
      tableRevenueMap[ord.tableNumber].revenue += ord.totalAmount || 0;
    }
  }

  const topTables = Object.values(tableRevenueMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // 6. AI Estimates & Forecast
  const avgDailyWeekSales = Math.round(weekSales / 7);
  const forecastedTomorrowSales = Math.round(avgDailyWeekSales * 1.08); // AI Estimate based on week avg + trend
  const forecastedNext7DaysSales = Math.round(avgDailyWeekSales * 7 * 1.05);

  return {
    restaurantName: restaurant.name,
    sales: {
      todaySales,
      todayBillsCount,
      avgBillValue,
      yesterdaySales,
      weekSales,
      monthSales,
      salesGrowthVsYesterday,
    },
    payments: {
      upiSales,
      cashSales,
      cardSales,
      upiPercent,
      cashPercent,
      cardPercent,
    },
    menu: {
      bestSellingItems,
      highestRevenueItems,
      rarelyOrderedItems,
    },
    customers: {
      totalUniqueCustomers,
      repeatCustomersCount,
      repeatRate,
      topCustomers,
    },
    tables: {
      totalTablesCount: tables.length,
      topTables,
    },
    inventory: {
      available: false,
      message: "Inventory stock data is not available yet.",
    },
    profit: {
      available: false,
      message: "Profit cannot be calculated accurately because item cost/purchase data is missing.",
    },
    forecast: {
      tomorrowEstimate: forecastedTomorrowSales,
      next7DaysEstimate: forecastedNext7DaysSales,
    },
  };
}

export async function askAIAssistantChatAction(userQuery: string, branchId?: string) {
  const data = await getAIAssistantDataAction(branchId);
  const q = userQuery.toLowerCase().trim();

  let answer = "";
  let category: "REAL_DATA" | "AI_CALCULATION" | "AI_ESTIMATE" | "AI_RECOMMENDATION" = "REAL_DATA";

  if (q.includes("today") && (q.includes("sale") || q.includes("revenue") || q.includes("earn"))) {
    category = "REAL_DATA";
    answer = `Today's total sales are ₹${data.sales.todaySales.toLocaleString("en-IN")} from ${data.sales.todayBillsCount} paid bills. Average bill value is ₹${data.sales.avgBillValue}.`;
    if (data.sales.yesterdaySales > 0) {
      answer += ` Sales are ${data.sales.salesGrowthVsYesterday >= 0 ? `${data.sales.salesGrowthVsYesterday}% higher` : `${Math.abs(data.sales.salesGrowthVsYesterday)}% lower`} than yesterday (₹${data.sales.yesterdaySales.toLocaleString("en-IN")}).`;
    }
  } else if (q.includes("payment") || q.includes("upi") || q.includes("cash") || q.includes("card")) {
    category = "REAL_DATA";
    answer = `Payment breakdown for today:\n• UPI: ₹${data.payments.upiSales.toLocaleString("en-IN")} (${data.payments.upiPercent}%)\n• Cash: ₹${data.payments.cashSales.toLocaleString("en-IN")} (${data.payments.cashPercent}%)\n• Card: ₹${data.payments.cardSales.toLocaleString("en-IN")} (${data.payments.cardPercent}%)`;
  } else if (q.includes("best") || q.includes("top") || q.includes("popular")) {
    category = "REAL_DATA";
    const topItem = data.menu.bestSellingItems[0];
    if (topItem) {
      answer = `Your #1 best-selling item is "${topItem.name}" with ${topItem.quantity} total orders generating ₹${topItem.revenue.toLocaleString("en-IN")} in revenue!`;
    } else {
      answer = "Not enough order history yet to determine the top item.";
    }
  } else if (q.includes("table") && (q.includes("best") || q.includes("top") || q.includes("earn"))) {
    category = "REAL_DATA";
    const topTable = data.tables.topTables[0];
    if (topTable) {
      answer = `Table ${topTable.tableNumber} is your highest-grossing table, generating ₹${topTable.revenue.toLocaleString("en-IN")} across ${topTable.count} orders.`;
    } else {
      answer = "All active tables are currently performing equally.";
    }
  } else if (q.includes("report") || q.includes("summary") || q.includes("daily")) {
    category = "AI_CALCULATION";
    answer = `📊 TODAY'S EXECUTIVE REPORT:\n• Sales: ₹${data.sales.todaySales.toLocaleString("en-IN")}\n• Total Bills: ${data.sales.todayBillsCount}\n• Avg Bill: ₹${data.sales.avgBillValue}\n• Top Payment Mode: ${data.payments.upiSales >= data.payments.cashSales ? "UPI" : "Cash"}\n• Key Insight: ${data.sales.todaySales > 0 ? "Strong dining traffic detected." : "Dining traffic is building up."}`;
  } else if (q.includes("offer") || q.includes("promote") || q.includes("slow")) {
    category = "AI_RECOMMENDATION";
    const topItem = data.menu.bestSellingItems[0]?.name || "Special Chai";
    answer = `🎯 RECOMMENDED OFFER:\nLaunch a "3-5 PM Afternoon Combo" featuring "${topItem} + Bun Maska" at ₹129 (Special Offer Price) to drive traffic during quiet hours!`;
  } else if (q.includes("forecast") || q.includes("predict") || q.includes("tomorrow")) {
    category = "AI_ESTIMATE";
    answer = `📈 AI ESTIMATE: Projected sales for tomorrow are estimated at ₹${data.forecast.tomorrowEstimate.toLocaleString("en-IN")}, with 7-day projected revenue reaching ₹${data.forecast.next7DaysEstimate.toLocaleString("en-IN")}.`;
  } else if (q.includes("customer")) {
    category = "REAL_DATA";
    answer = `Customer Intelligence Summary:\n• Total Customers: ${data.customers.totalUniqueCustomers}\n• Repeat Customer Rate: ${data.customers.repeatRate}%\n• Top Customer: ${data.customers.topCustomers[0]?.name || "N/A"} (${data.customers.topCustomers[0]?.count || 0} visits)`;
  } else {
    category = "AI_CALCULATION";
    answer = `RestroMind AI Intelligence Analysis for ${data.restaurantName}:\n• Today's Sales: ₹${data.sales.todaySales.toLocaleString("en-IN")}\n• Total Bills: ${data.sales.todayBillsCount}\n• Top Item: ${data.menu.bestSellingItems[0]?.name || "N/A"}\nHow else can I assist your restaurant operations today?`;
  }

  return {
    query: userQuery,
    answer,
    category,
    timestamp: new Date().toLocaleTimeString(),
  };
}
