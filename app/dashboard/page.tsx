import React from "react";
import { getDashboardAnalytics } from "@/lib/validations/actions/analytics";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import AnalyticsDashboard from "./analytics-dashboard";
import { seedDemoData } from "@/lib/validations/actions/seed";

export default async function DashboardPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  let analytics = await getDashboardAnalytics(restaurant);

  // Auto-seed if the restaurant has 0 categories (fresh presentation workspace)
  if (analytics.metrics.totalCategories === 0) {
    await seedDemoData();
    // Fetch fresh analytics after seeding
    analytics = await getDashboardAnalytics(restaurant);
  }

  return (
    <AnalyticsDashboard
      restaurant={restaurant}
      metrics={analytics.metrics}
      categoryData={analytics.categoryData}
      priceData={analytics.priceData}
      recentLogs={analytics.recentLogs as any}
      topSellingFood={analytics.topSellingFood}
    />
  );
}
