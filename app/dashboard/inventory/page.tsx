import React from "react";
import { getInventoryItems } from "@/lib/validations/actions/inventory";
import { getSuppliers } from "@/lib/validations/actions/supplier";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import InventoryList from "./inventory-list";

export default async function InventoryPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const [{ items, total, lowStockCount }, { suppliers }] = await Promise.all([
    getInventoryItems("", "all", "all", 1, 10, "createdAt-desc", restaurant),
    getSuppliers("", "ACTIVE", 1, 100, "name-asc", restaurant),
  ]);

  return (
    <div className="space-y-6">
      <InventoryList
        initialItems={items as any}
        initialTotal={total}
        lowStockCount={lowStockCount}
        suppliers={suppliers as any}
      />
    </div>
  );
}
