import React from "react";
import { getActiveBranchesAction } from "../actions/stock-items";
import { getRecipesAction } from "../actions/recipes";
import RecipesClient from "./recipes-client";

export default async function RecipesPage() {
  const branches = await getActiveBranchesAction();
  const initialBranchId = branches[0]?.id;
  const initialData = await getRecipesAction(initialBranchId);

  return <RecipesClient initialData={initialData} branches={branches} />;
}
