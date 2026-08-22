import React from "react";
import { getEmployees } from "@/lib/validations/actions/employee";
import { getActiveRestaurant } from "@/lib/restaurant";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import EmployeeList from "./employee-list";

export default async function EmployeesPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const [{ employees, total }, branches] = await Promise.all([
    getEmployees("", "all", "all", 1, 10, "fullName-asc", restaurant),
    prisma.branch.findMany({
      where: { restaurantId: restaurant.id },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <EmployeeList
        initialEmployees={employees as any}
        initialTotal={total}
        branches={branches as any}
      />
    </div>
  );
}
