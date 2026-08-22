"use client";

import React, { useState } from "react";
import { BookOpen, Plus, Trash2, Edit2, Utensils, X, Building2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveRecipeAction, deleteRecipeAction, getRecipesAction } from "../actions/recipes";

interface RecipesClientProps {
  initialData: {
    recipes: any[];
    menuItems: { id: string; name: string; price: number }[];
    stockItems: { id: string; name: string; unit: string; currentQuantity: number }[];
    selectedBranchId?: string;
  };
  branches: { id: string; name: string }[];
}

export default function RecipesClient({
  initialData,
  branches,
}: RecipesClientProps) {
  const [recipes, setRecipes] = useState(initialData.recipes);
  const [menuItems] = useState(initialData.menuItems);
  const [stockItems] = useState(initialData.stockItems);
  const [selectedBranchId, setSelectedBranchId] = useState(
    initialData.selectedBranchId || (branches[0]?.id ?? "")
  );

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<any | null>(null);

  // Recipe Form state
  const [selectedMenuItemId, setSelectedMenuItemId] = useState(menuItems[0]?.id || "");
  const [description, setDescription] = useState("");
  const [ingredientRows, setIngredientRows] = useState<
    { stockItemId: string; quantity: number; unit: string }[]
  >([{ stockItemId: stockItems[0]?.id || "", quantity: 100, unit: "g" }]);

  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const refreshRecipes = async (branchId = selectedBranchId) => {
    try {
      const res = await getRecipesAction(branchId);
      setRecipes(res.recipes);
    } catch (e) {
      console.error(e);
    }
  };

  const handleBranchChange = (branchId: string) => {
    setSelectedBranchId(branchId);
    refreshRecipes(branchId);
  };

  const openAddModal = () => {
    setEditingRecipe(null);
    setSelectedMenuItemId(menuItems[0]?.id || "");
    setDescription("");
    setIngredientRows([
      { stockItemId: stockItems[0]?.id || "", quantity: 100, unit: "g" },
    ]);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (recipe: any) => {
    setEditingRecipe(recipe);
    setSelectedMenuItemId(recipe.menuItemId);
    setDescription(recipe.description || "");
    setIngredientRows(
      recipe.ingredients.map((ing: any) => ({
        stockItemId: ing.stockItemId,
        quantity: ing.quantity,
        unit: ing.unit || "g",
      }))
    );
    setFormError("");
    setIsModalOpen(true);
  };

  const addIngredientRow = () => {
    setIngredientRows([
      ...ingredientRows,
      { stockItemId: stockItems[0]?.id || "", quantity: 100, unit: "g" },
    ]);
  };

  const removeIngredientRow = (index: number) => {
    if (ingredientRows.length <= 1) return;
    setIngredientRows(ingredientRows.filter((_, i) => i !== index));
  };

  const updateIngredientRow = (index: number, field: string, value: any) => {
    const updated = [...ingredientRows];
    updated[index] = { ...updated[index], [field]: value };

    // Auto update unit from stock item default
    if (field === "stockItemId") {
      const item = stockItems.find((s) => s.id === value);
      if (item) {
        updated[index].unit = item.unit === "kg" ? "g" : item.unit;
      }
    }

    setIngredientRows(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      const res = await saveRecipeAction({
        menuItemId: selectedMenuItemId,
        branchId: selectedBranchId,
        description,
        ingredients: ingredientRows,
      });

      if (res.error) {
        setFormError(res.error);
      } else {
        setIsModalOpen(false);
        refreshRecipes();
      }
    } catch (err) {
      setFormError("Failed to save recipe.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (recipeId: string, name: string) => {
    if (!confirm(`Delete recipe for "${name}"?`)) return;
    try {
      await deleteRecipeAction(recipeId);
      refreshRecipes();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-4 rounded-xl border border-white/10">
        <div className="flex items-center gap-3">
          <Building2 className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-semibold text-zinc-300">Branch:</span>
          {branches.length > 0 ? (
            <select
              value={selectedBranchId}
              onChange={(e) => handleBranchChange(e.target.value)}
              className="bg-zinc-800 border border-white/10 text-white text-xs font-semibold rounded-lg px-3 py-1.5 focus:outline-none focus:border-amber-500"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs text-zinc-500">Main Branch</span>
          )}
        </div>

        <Button
          onClick={openAddModal}
          disabled={menuItems.length === 0 || stockItems.length === 0}
          className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs gap-1.5 rounded-xl"
        >
          <Plus className="h-4 w-4" /> ➕ Create Recipe
        </Button>
      </div>

      {/* Recipe Cards List */}
      {recipes.length === 0 ? (
        <div className="p-12 text-center bg-zinc-900/40 rounded-2xl border border-white/10">
          <BookOpen className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-white">No Dish Recipes Configured</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
            Link ingredients to menu items (e.g., Margherita Pizza → Flour 200g, Cheese 100g) so stock automatically reduces when customer orders arrive.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              className="bg-zinc-900/80 border border-white/10 rounded-2xl p-6 space-y-4 hover:border-zinc-700 transition-all shadow-xl flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                      <Utensils className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{recipe.menuItem?.name || recipe.name}</h3>
                      <p className="text-xs text-zinc-400 font-medium">₹{recipe.menuItem?.price}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEditModal(recipe)}
                      className="h-8 w-8 p-0 text-zinc-400 hover:text-white"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(recipe.id, recipe.menuItem?.name || recipe.name)}
                      className="h-8 w-8 p-0 text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {recipe.description && (
                  <p className="text-xs text-zinc-400 italic bg-zinc-950/40 p-2 rounded-lg border border-white/5">
                    {recipe.description}
                  </p>
                )}

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block">
                    Ingredients per 1 order:
                  </span>
                  <div className="space-y-1.5">
                    {recipe.ingredients.map((ing: any) => (
                      <div
                        key={ing.id}
                        className="flex items-center justify-between text-xs bg-zinc-950/60 p-2 rounded-lg border border-white/5"
                      >
                        <span className="font-semibold text-zinc-200">{ing.stockItem?.name}</span>
                        <span className="font-bold text-amber-400">
                          → {ing.quantity} {ing.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Recipe Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-base font-bold text-white">
                {editingRecipe ? "✏️ Edit Recipe" : "🍕 Create Dish Recipe"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Select Menu Item *</label>
                <select
                  required
                  disabled={!!editingRecipe}
                  value={selectedMenuItemId}
                  onChange={(e) => setSelectedMenuItemId(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  {menuItems.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (₹{m.price})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Recipe Description (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Standard 10-inch Margherita Pizza portion"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Dynamic Ingredients Rows */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-400 uppercase tracking-wide">
                    Linked Stock Ingredients *
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={addIngredientRow}
                    className="h-7 text-xs text-amber-400 hover:bg-amber-500/10 gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Ingredient
                  </Button>
                </div>

                {ingredientRows.map((row, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-zinc-950/60 p-2.5 rounded-xl border border-white/10">
                    <select
                      value={row.stockItemId}
                      onChange={(e) => updateIngredientRow(idx, "stockItemId", e.target.value)}
                      className="flex-grow bg-zinc-900 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      {stockItems.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.unit})
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="Qty"
                      value={row.quantity}
                      onChange={(e) => updateIngredientRow(idx, "quantity", parseFloat(e.target.value) || 0)}
                      className="w-24 bg-zinc-900 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />

                    <input
                      type="text"
                      placeholder="Unit"
                      value={row.unit}
                      onChange={(e) => updateIngredientRow(idx, "unit", e.target.value)}
                      className="w-16 bg-zinc-900 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />

                    {ingredientRows.length > 1 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => removeIngredientRow(idx)}
                        className="h-7 w-7 p-0 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs text-zinc-400 hover:text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs"
                >
                  {submitting ? "Saving..." : "Save Recipe"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
