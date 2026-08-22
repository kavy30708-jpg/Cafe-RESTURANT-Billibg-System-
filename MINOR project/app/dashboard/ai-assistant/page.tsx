import { getActiveRestaurant } from "@/lib/restaurant";
import { prisma } from "@/lib/prisma";
import { getAIAssistantDataAction } from "@/lib/validations/actions/ai-assistant";
import AIAssistantClient from "./ai-assistant-client";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AIAssistantPage() {
  const restaurant = await getActiveRestaurant();
  if (!restaurant) {
    redirect("/auth/login");
  }

  const [branches, initialData] = await Promise.all([
    prisma.branch.findMany({
      where: { restaurantId: restaurant.id, isActive: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    getAIAssistantDataAction(),
  ]);

  return <AIAssistantClient initialData={initialData} branches={branches} />;
}
