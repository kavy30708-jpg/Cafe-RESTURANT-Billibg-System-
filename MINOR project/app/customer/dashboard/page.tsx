import React from "react";
import { getCustomerDashboardData, getCustomerOrdersAction } from "@/app/customer/actions";
import { redirect } from "next/navigation";
import CustomerDashboardClient from "./customer-dashboard-client";

export default async function CustomerDashboardPage() {
  const data = await getCustomerDashboardData();

  if (!data) {
    redirect("/customer/login");
  }

  const initialOrders = await getCustomerOrdersAction();

  return (
    <CustomerDashboardClient
      restaurantName={data.restaurant.name}
      branchName={data.branch?.name || "Main Branch"}
      tableNumber={data.tableNumber}
      customerName={data.customerName}
      categories={data.categories as any}
      allMenuItems={data.allMenuItems as any}
      initialOrders={initialOrders as any}
    />
  );
}
