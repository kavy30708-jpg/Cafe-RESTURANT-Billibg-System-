import React from "react";
import { getBranches, getBranchManagers } from "@/lib/actions/branch";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import BranchList from "./branch-list";

export default async function BranchesPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const [{ branches, total }, managers] = await Promise.all([
    getBranches("", 1, 5, restaurant),
    getBranchManagers(restaurant),
  ]);

  return (
    <div className="space-y-6">
      <BranchList
        initialBranches={branches as any}
        initialTotal={total}
        managers={managers as any}
      />
    </div>
  );
}
