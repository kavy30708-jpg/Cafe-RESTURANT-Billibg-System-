import React from "react";
import { getTables } from "@/lib/validations/actions/table";
import { getActiveRestaurant } from "@/lib/restaurant";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import TableGrid from "./table-grid";

export default async function TablesPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const [tables, branches] = await Promise.all([
    getTables("all", "all", restaurant),
    prisma.branch.findMany({
      where: { restaurantId: restaurant.id },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <TableGrid initialTables={tables as any} branches={branches as any} />
    </div>
  );
}
