import React from "react";
import { getOrders } from "@/lib/validations/actions/order";
import { getCustomers } from "@/lib/validations/actions/customer";
import { getTables } from "@/lib/validations/actions/table";
import { getActiveRestaurant } from "@/lib/restaurant";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import BillingView from "./billing-view";

export default async function BillingPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const [{ customers }, tables, menuItems] = await Promise.all([
    getCustomers("", 1, 100, "name-asc", restaurant),
    getTables("all", "all", restaurant),
    prisma.menuItem.findMany({
      where: { restaurantId: restaurant.id, isAvailable: true },
      select: { id: true, name: true, price: true, category: { select: { name: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <BillingView
        restaurant={restaurant}
        customers={customers as any}
        tables={tables as any}
        menuItems={menuItems as any}
      />
    </div>
  );
}
