import React from "react";
import { getActiveBranchesAction } from "../actions/stock-items";
import { getSuppliersAction } from "../actions/suppliers";
import SuppliersClient from "./suppliers-client";

export default async function SuppliersPage() {
  const branches = await getActiveBranchesAction();
  const initialBranchId = branches[0]?.id;
  const suppliers = await getSuppliersAction(initialBranchId);

  return <SuppliersClient initialSuppliers={suppliers} branches={branches} />;
}
