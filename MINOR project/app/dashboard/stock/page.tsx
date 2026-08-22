import React from "react";
import {
  getDashboardStockMetricsAction,
  getActiveBranchesAction,
} from "./actions/stock-items";
import StockDashboardClient from "./dashboard-client";

export default async function StockDashboardPage() {
  const branches = await getActiveBranchesAction();
  const initialBranchId = branches[0]?.id;
  const metrics = await getDashboardStockMetricsAction(initialBranchId);

  return (
    <StockDashboardClient
      initialMetrics={metrics}
      branches={branches}
      fetchMetricsAction={getDashboardStockMetricsAction}
    />
  );
}
