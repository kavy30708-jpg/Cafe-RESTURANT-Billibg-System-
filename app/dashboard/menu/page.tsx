import React from "react";
import { getMenuItems } from "@/lib/actions/menu";
import { getCategories } from "@/lib/actions/category";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import MenuList from "./menu-list";

export default async function MenuPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const [{ menuItems, total }, categories] = await Promise.all([
    getMenuItems("", "all", "all", "all", 1, 6, restaurant),
    getCategories("", restaurant),
  ]);

  return (
    <div className="space-y-6">
      <MenuList
        initialItems={menuItems as any}
        initialTotal={total}
        categories={categories as any}
      />
    </div>
  );
}
