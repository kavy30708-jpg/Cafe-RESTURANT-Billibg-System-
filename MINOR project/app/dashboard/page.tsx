import React from "react";
import { getDashboardAnalytics } from "@/lib/validations/actions/analytics";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import AnalyticsDashboard from "./analytics-dashboard";

export default async function DashboardPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const analytics = await getDashboardAnalytics(restaurant);

  return (
    <AnalyticsDashboard
      restaurant={restaurant}
      metrics={analytics.metrics}
      categoryData={analytics.categoryData}
      priceData={analytics.priceData}
      recentLogs={analytics.recentLogs as any}
    />
  );
}
