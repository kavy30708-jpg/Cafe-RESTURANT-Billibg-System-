import React from "react";
import { getBillingInitialData } from "@/lib/validations/actions/billing";
import BillingClient from "./billing-client";

export default async function BillingPage() {
  const { restaurant, branches, categories, menuItems } = await getBillingInitialData();

  return (
    <BillingClient
      restaurantName={restaurant.name}
      branches={branches}
      categories={categories as any}
      menuItems={menuItems as any}
    />
  );
}
