import React from "react";
import { getOrders } from "@/lib/validations/actions/order";
import { getCustomers } from "@/lib/validations/actions/customer";
import { getTables } from "@/lib/validations/actions/table";
import { getActiveRestaurant } from "@/lib/restaurant";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import OrderList from "./order-list";

export default async function OrdersPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const [{ orders, total, pendingCount, todayRevenue }, { customers }, tables, menuItems] = await Promise.all([
    getOrders("", "all", "all", 1, 10, "createdAt-desc", restaurant),
    getCustomers("", 1, 100, "name-asc", restaurant),
    getTables("all", "all", restaurant),
    prisma.menuItem.findMany({
      where: { restaurantId: restaurant.id, isAvailable: true },
      select: { id: true, name: true, price: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <OrderList
        initialOrders={orders as any}
        initialTotal={total}
        pendingCount={pendingCount}
        todayRevenue={todayRevenue}
        customers={customers as any}
        tables={tables as any}
        menuItems={menuItems as any}
      />
    </div>
  );
}
