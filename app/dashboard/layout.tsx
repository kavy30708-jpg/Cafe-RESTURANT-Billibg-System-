import React from "react";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import SidebarClient from "./sidebar-client";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const restaurantName = restaurant.name;
  const logoUrl = restaurant.logoUrl;
  const ownerName = restaurant.ownerName || "Restaurant Owner";
  const userEmail = restaurant.email || "";

  return (
    <SidebarClient
      restaurantName={restaurantName}
      logoUrl={logoUrl}
      ownerName={ownerName}
      userEmail={userEmail}
    >
      {children}
    </SidebarClient>
  );
}
