import React from "react";
import { getActiveBranchesAction } from "../actions/stock-items";
import { getStockReportsAction } from "../actions/reports";
import StockReportsClient from "./reports-client";

export default async function StockReportsPage() {
  const branches = await getActiveBranchesAction();
  const initialBranchId = branches[0]?.id;
  const reports = await getStockReportsAction({ branchId: initialBranchId, period: "TODAY" });

  return <StockReportsClient initialReports={reports} branches={branches} />;
}
