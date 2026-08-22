import React from "react";
import { getActiveBranchesAction } from "../actions/stock-items";
import { getStockHistoryAction } from "../actions/history";
import StockHistoryClient from "./history-client";

export default async function StockHistoryPage() {
  const branches = await getActiveBranchesAction();
  const initialBranchId = branches[0]?.id;
  const initialData = await getStockHistoryAction({ branchId: initialBranchId, page: 1, limit: 20 });

  return <StockHistoryClient initialData={initialData} branches={branches} />;
}
