import React from "react";
import { getReservations } from "@/lib/validations/actions/reservation";
import { getTables } from "@/lib/validations/actions/table";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import ReservationList from "./reservation-list";

export default async function ReservationsPage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const [{ reservations, total, pendingCount }, tables] = await Promise.all([
    getReservations("", "all", 1, 10, "createdAt-desc", restaurant),
    getTables("all", "all", restaurant),
  ]);

  return (
    <div className="space-y-6">
      <ReservationList
        initialReservations={reservations as any}
        initialTotal={total}
        pendingCount={pendingCount}
        tables={tables as any}
      />
    </div>
  );
}
