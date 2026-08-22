import React from "react";
import { getStockItemsAction, getActiveBranchesAction } from "../actions/stock-items";
import { getStockOutHistoryAction } from "../actions/stock-out";
import StockOutClient from "./stock-out-client";

export default async function StockOutPage() {
  const branches = await getActiveBranchesAction();
  const initialBranchId = branches[0]?.id;

  const [itemsRes, history] = await Promise.all([
    getStockItemsAction({ branchId: initialBranchId, page: 1, limit: 100 }),
    getStockOutHistoryAction(initialBranchId, 20),
  ]);

  return (
    <StockOutClient
      stockItems={itemsRes.items}
      initialHistory={history}
    />
  );
}
