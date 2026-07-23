import React from "react";
import { getCategories } from "@/lib/actions/category";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import CategoryList from "./category-list";

export default async function CategoriesPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const categories = await getCategories("", restaurant);

  return (
    <div className="space-y-6">
      <CategoryList initialCategories={categories as any} />
    </div>
  );
}
