import React from "react";
import { getOwnerBranchesAndTables } from "@/lib/validations/actions/table-qr";
import TableQRClient from "./table-qr-client";

export const dynamic = "force-dynamic";

export default async function CustomerQRPage() {
  const { restaurant, branches, tables } = await getOwnerBranchesAndTables();

  return (
    <TableQRClient
      restaurantName={restaurant.name}
      branches={branches}
      initialTables={tables as any}
    />
  );
}
