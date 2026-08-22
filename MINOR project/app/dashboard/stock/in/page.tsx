import React from "react";
import { getStockItemsAction, getActiveBranchesAction } from "../actions/stock-items";
import { getSuppliersAction } from "../actions/suppliers";
import { getStockInHistoryAction } from "../actions/stock-in";
import StockInClient from "./stock-in-client";

export default async function StockInPage() {
  const branches = await getActiveBranchesAction();
  const initialBranchId = branches[0]?.id;

  const [itemsRes, suppliers, history] = await Promise.all([
    getStockItemsAction({ branchId: initialBranchId, page: 1, limit: 100 }),
    getSuppliersAction(initialBranchId),
    getStockInHistoryAction(initialBranchId, 20),
  ]);

  return (
    <StockInClient
      stockItems={itemsRes.items}
      suppliers={suppliers}
      initialHistory={history}
    />
  );
}
