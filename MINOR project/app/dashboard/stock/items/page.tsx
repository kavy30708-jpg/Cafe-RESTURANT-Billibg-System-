import React from "react";
import {
  getStockItemsAction,
  getActiveBranchesAction,
} from "../actions/stock-items";
import { getSuppliersAction } from "../actions/suppliers";
import StockItemsClient from "./items-client";

export default async function StockItemsPage() {
  const branches = await getActiveBranchesAction();
  const initialBranchId = branches[0]?.id;
  const [initialData, suppliers] = await Promise.all([
    getStockItemsAction({ branchId: initialBranchId, page: 1, limit: 15 }),
    getSuppliersAction(initialBranchId),
  ]);

  return (
    <StockItemsClient
      initialData={initialData}
      branches={branches}
      suppliers={suppliers}
    />
  );
}
