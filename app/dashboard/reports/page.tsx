import React from "react";
import { getReportsData } from "@/lib/validations/actions/reports";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import ReportsView from "./reports-view";

export default async function ReportsPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const reportsData = await getReportsData("daily");

  return (
    <div className="space-y-6">
      <ReportsView initialReportsData={reportsData} />
    </div>
  );
}
