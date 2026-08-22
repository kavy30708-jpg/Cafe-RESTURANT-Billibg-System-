import React from "react";
import { getMenuItems } from "@/lib/validations/actions/menu";
import { getCategories } from "@/lib/validations/actions/category";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import MenuList from "./menu-list";

export default async function MenuPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const [{ menuItems, total }, categoriesData] = await Promise.all([
    getMenuItems("", "all", "all", "all", 1, 6, "createdAt-desc", restaurant),
    getCategories("", "all", 1, 100, "createdAt-desc", restaurant),
  ]);

  return (
    <div className="space-y-6">
      <MenuList
        initialItems={menuItems as any}
        initialTotal={total}
        categories={(categoriesData?.categories || []) as any}
      />
    </div>
  );
}
