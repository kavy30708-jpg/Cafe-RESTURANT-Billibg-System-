import React from "react";
import { getActiveRestaurant } from "@/lib/restaurant";
import { redirect } from "next/navigation";
import ProfileForm from "./profile-form";

export default async function ProfilePage() {
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  // Ensure default formatting
  const initialData = {
    name: restaurant.name,
    logoUrl: restaurant.logoUrl,
    ownerName: restaurant.ownerName,
    phone: restaurant.phone,
    email: restaurant.email,
    gstNumber: restaurant.gstNumber,
    address: restaurant.address,
    openingTime: restaurant.openingTime,
    closingTime: restaurant.closingTime,
    currency: restaurant.currency,
    timezone: restaurant.timezone,
  };

  return (
    <div className="space-y-6">
      <ProfileForm initialData={initialData} />
    </div>
  );
}
