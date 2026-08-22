import React from "react";
import { getSuppliers } from "@/lib/validations/actions/supplier";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import SupplierList from "./supplier-list";

export default async function SuppliersPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const { suppliers, total } = await getSuppliers("", "all", 1, 10, "createdAt-desc", restaurant);

  return (
    <div className="space-y-6">
      <SupplierList initialSuppliers={suppliers as any} initialTotal={total} />
    </div>
  );
}
