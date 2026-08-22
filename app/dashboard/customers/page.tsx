import React from "react";
import { getCustomers } from "@/lib/validations/actions/customer";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import CustomerList from "./customer-list";

export default async function CustomersPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const { customers, total } = await getCustomers("", 1, 10, "totalSpending-desc", restaurant);

  return (
    <div className="space-y-6">
      <CustomerList initialCustomers={customers as any} initialTotal={total} />
    </div>
  );
}
