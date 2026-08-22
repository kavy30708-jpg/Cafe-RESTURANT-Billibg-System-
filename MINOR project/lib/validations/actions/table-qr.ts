"use server";

import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { generateQRToken, buildCustomerQRUrl } from "@/lib/customer-qr";
import { generateQRDataURL } from "@/lib/qr-generator";
import { revalidatePath } from "next/cache";

export async function getOwnerBranchesAndTables() {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    throw new Error("Restaurant not found or unauthorized.");
  }

  const branches = await prisma.branch.findMany({
    where: { restaurantId: restaurant.id },
    orderBy: { name: "asc" },
  });

  const tables = await prisma.diningTable.findMany({
    where: { restaurantId: restaurant.id },
    include: {
      branch: true,
    },
    orderBy: { tableNumber: "asc" },
  });

  return { restaurant, branches, tables };
}

export async function createDiningTableAction(formData: {
  branchId: string;
  tableNumber: string;
}) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    return { error: "Unauthorized access." };
  }

  if (!formData.branchId || !formData.tableNumber) {
    return { error: "Branch and Table Number are required." };
  }

  const tableNumberFormatted = formData.tableNumber.trim().toUpperCase();

  const existing = await prisma.diningTable.findFirst({
    where: {
      restaurantId: restaurant.id,
      branchId: formData.branchId,
      tableNumber: tableNumberFormatted,
    },
  });

  if (existing) {
    return { error: `Table ${tableNumberFormatted} already exists in this branch.` };
  }

  const table = await prisma.diningTable.create({
    data: {
      tableNumber: tableNumberFormatted,
      branchId: formData.branchId,
      restaurantId: restaurant.id,
    },
  });

  const token = generateQRToken({
    restaurantId: restaurant.id,
    branchId: table.branchId,
    tableId: table.id,
    tableNumber: table.tableNumber,
  });

  await prisma.diningTable.update({
    where: { id: table.id },
    data: { qrToken: token },
  });

  const branch = await prisma.branch.findUnique({
    where: { id: formData.branchId },
    select: { id: true, name: true },
  });

  revalidatePath("/dashboard/customer-qr");
  return {
    success: true,
    message: `Table ${table.tableNumber} created successfully.`,
    table: {
      id: table.id,
      tableNumber: table.tableNumber,
      branchId: table.branchId,
      branch: branch || { id: table.branchId, name: "Main Branch" },
    },
  };
}

export async function deleteDiningTableAction(tableId: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    return { error: "Unauthorized access." };
  }

  await prisma.diningTable.delete({
    where: {
      id: tableId,
      restaurantId: restaurant.id,
    },
  });

  revalidatePath("/dashboard/customer-qr");
  return { success: true, message: "Table deleted successfully." };
}

export async function getTableQRDetailsAction(tableId: string, hostHeader?: string) {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    return { error: "Unauthorized access." };
  }

  const table = await prisma.diningTable.findFirst({
    where: { id: tableId, restaurantId: restaurant.id },
    include: { branch: true },
  });

  if (!table) {
    return { error: "Table not found." };
  }

  const token = generateQRToken({
    restaurantId: restaurant.id,
    branchId: table.branchId,
    tableId: table.id,
    tableNumber: table.tableNumber,
  });

  const targetUrl = buildCustomerQRUrl(
    {
      restaurantId: restaurant.id,
      branchId: table.branchId,
      tableId: table.id,
      tableNumber: table.tableNumber,
      token,
    },
    hostHeader
  );

  const qrDataUrl = await generateQRDataURL(targetUrl, {
    margin: 4,
    width: 512,
    errorCorrectionLevel: "H",
  });

  return {
    success: true,
    tableNumber: table.tableNumber,
    branchName: table.branch.name,
    restaurantName: restaurant.name,
    targetUrl,
    qrDataUrl,
  };
}
