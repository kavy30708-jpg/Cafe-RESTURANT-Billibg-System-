import React from "react";
import { prisma } from "@/lib/prisma";
import { verifyQRToken } from "@/lib/customer-qr";
import { getCustomerTableSession } from "@/lib/customer-session";
import CustomerLoginClient from "./customer-login-client";

interface PageProps {
  searchParams: Promise<{
    restaurantId?: string;
    branchId?: string;
    tableId?: string;
    tableNumber?: string;
    token?: string;
  }>;
}

export default async function CustomerLoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  let restaurantName = "RestoMind Restaurant";
  let branchName = "Main Branch";
  let tableNumber = params.tableNumber || "T-01";
  let restaurantId = params.restaurantId || "";
  let branchId = params.branchId || "";
  let tableId = params.tableId || "";
  let token = params.token || "";
  let errorMsg: string | null = null;

  if (token && restaurantId && branchId && tableId) {
    // 1. Read-only signature check
    const payload = verifyQRToken(token);
    if (
      !payload ||
      payload.restaurantId !== restaurantId ||
      payload.branchId !== branchId ||
      payload.tableId !== tableId
    ) {
      errorMsg = "Security check failed: Invalid or tampered table QR token.";
    } else {
      // 2. Read-only DB queries for display
      const restaurant = await prisma.restaurant.findUnique({
        where: { id: restaurantId },
      });
      const branch = await prisma.branch.findFirst({
        where: { id: branchId, restaurantId, isActive: true },
      });
      const table = await prisma.diningTable.findFirst({
        where: { id: tableId, branchId, restaurantId, isActive: true },
      });

      if (!restaurant || !branch || !table) {
        errorMsg = "Invalid QR Code: Restaurant, Branch, or Table not found.";
      } else {
        restaurantName = restaurant.name;
        branchName = branch.name;
        tableNumber = table.tableNumber;
      }
    }
  } else {
    // Read-only session check from cookies
    const session = await getCustomerTableSession();
    if (session) {
      restaurantId = session.restaurantId;
      branchId = session.branchId;
      tableId = session.tableId;
      tableNumber = session.tableNumber;

      const restaurant = await prisma.restaurant.findUnique({
        where: { id: session.restaurantId },
      });
      if (restaurant) restaurantName = restaurant.name;

      const branch = await prisma.branch.findUnique({
        where: { id: session.branchId },
      });
      if (branch) branchName = branch.name;
    }
  }

  return (
    <CustomerLoginClient
      restaurantName={restaurantName}
      branchName={branchName}
      tableNumber={tableNumber}
      restaurantId={restaurantId}
      branchId={branchId}
      tableId={tableId}
      token={token}
      error={errorMsg}
    />
  );
}
