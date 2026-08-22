"use client";

import React, { useState } from "react";
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertTriangle,
  Building2,
  X,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  addStockItemAction,
  updateStockItemAction,
  deleteStockItemAction,
  getStockItemsAction,
} from "../actions/stock-items";

interface StockItemsClientProps {
  initialData: {
    items: any[];
    total: number;
    pages: number;
    categories: string[];
    selectedBranchId?: string;
  };
  branches: { id: string; name: string }[];
  suppliers: { id: string; name: string; company?: string | null }[];
}

export default function StockItemsClient({
  initialData,
  branches,
  suppliers,
}: StockItemsClientProps) {
  const [items, setItems] = useState(initialData.items);
  const [total, setTotal] = useState(initialData.total);
  const [pages, setPages] = useState(initialData.pages);
  const [categories, setCategories] = useState(initialData.categories);

  const [selectedBranchId, setSelectedBranchId] = useState(
    initialData.selectedBranchId || (branches[0]?.id ?? "")
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    category: "Dairy",
    unit: "kg",
    currentQuantity: 0,
    minQuantity: 1,
    purchasePrice: 0,
    supplierId: "NONE",
    expiryDate: "",
  });
  const [formError, setFormError] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);

  const refreshItems = async (
    branchId = selectedBranchId,
    search = searchTerm,
    category = categoryFilter,
    page = currentPage
  ) => {
    setLoading(true);
    try {
      const res = await getStockItemsAction({
        branchId,
        search,
        category,
        page,
        limit: 15,
      });
      setItems(res.items);
      setTotal(res.total);
      setPages(res.pages);
      if (res.categories && res.categories.length > 0) {
        setCategories(res.categories);
      }
    } catch (e) {
      console.error("Error fetching items:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleBranchChange = (branchId: string) => {
    setSelectedBranchId(branchId);
    setCurrentPage(1);
    refreshItems(branchId, searchTerm, categoryFilter, 1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    refreshItems(selectedBranchId, searchTerm, categoryFilter, 1);
  };

  const handleCategoryChange = (category: string) => {
    setCategoryFilter(category);
    setCurrentPage(1);
    refreshItems(selectedBranchId, searchTerm, category, 1);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      category: "Dairy",
      unit: "kg",
      currentQuantity: 0,
      minQuantity: 2,
      purchasePrice: 0,
      supplierId: "NONE",
      expiryDate: "",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category || "General",
      unit: item.unit || "kg",
      currentQuantity: item.currentQuantity || 0,
      minQuantity: item.minQuantity || 0,
      purchasePrice: item.purchasePrice || 0,
      supplierId: item.supplierId || "NONE",
      expiryDate: item.expiryDate || "",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSubmitting(true);

    try {
      if (editingItem) {
        const res = await updateStockItemAction(editingItem.id, formData);
        if (res.error) {
          setFormError(res.error);
        } else {
          setIsModalOpen(false);
          refreshItems();
        }
      } else {
        const res = await addStockItemAction({
          ...formData,
          branchId: selectedBranchId,
        });
        if (res.error) {
          setFormError(res.error);
        } else {
          setIsModalOpen(false);
          refreshItems();
        }
      }
    } catch (err) {
      setFormError("Failed to save item.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await deleteStockItemAction(id);
      refreshItems();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900/60 p-4 rounded-xl border border-white/10">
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

        <div className="flex flex-wrap items-center gap-3">
          {/* Search Form */}
          <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search stock item..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-white/10 text-white text-xs rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-amber-500"
            />
          </form>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="bg-zinc-950 border border-white/10 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <Button
            onClick={openAddModal}
            className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs gap-1.5 rounded-xl"
          >
            <Plus className="h-4 w-4" /> ➕ Add Stock Item
          </Button>
        </div>
      </div>

      {/* Stock Items Table */}
      <div className="bg-zinc-900/80 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950/80 border-b border-white/10 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                <th className="p-4">Item Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Current Qty</th>
                <th className="p-4">Min Qty</th>
                <th className="p-4">Unit Price</th>
                <th className="p-4">Supplier</th>
                <th className="p-4">Expiry Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-zinc-300">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-zinc-500">
                    Loading stock items...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-zinc-500">
                    No stock items found. Click &quot;➕ Add Stock Item&quot; to create your first ingredient.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isLow = item.currentQuantity <= item.minQuantity && item.currentQuantity > 0;
                  const isOut = item.currentQuantity <= 0;

                  return (
                    <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-4 font-semibold text-white">
                        <div className="flex items-center gap-2">
                          <span>{item.name}</span>
                          {isOut ? (
                            <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-bold">
                              OUT
                            </span>
                          ) : isLow ? (
                            <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold">
                              LOW
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 text-[10px] font-medium border border-white/5">
                          {item.category}
                        </span>
                      </td>
                      <td className="p-4 font-bold">
                        <span className={isOut ? "text-rose-400" : isLow ? "text-amber-400" : "text-emerald-400"}>
                          {item.currentQuantity} {item.unit}
                        </span>
                      </td>
                      <td className="p-4 text-zinc-400">
                        {item.minQuantity} {item.unit}
                      </td>
                      <td className="p-4 font-medium text-white">₹{item.purchasePrice}</td>
                      <td className="p-4 text-zinc-400">
                        {item.supplier ? item.supplier.name : <span className="text-zinc-600">—</span>}
                      </td>
                      <td className="p-4 text-zinc-400">
                        {item.expiryDate ? item.expiryDate : <span className="text-zinc-600">—</span>}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditModal(item)}
                            className="h-8 w-8 p-0 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(item.id, item.name)}
                            className="h-8 w-8 p-0 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {pages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400 bg-zinc-950/40">
            <span>
              Showing page {currentPage} of {pages} ({total} items)
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={currentPage <= 1}
                onClick={() => {
                  const p = currentPage - 1;
                  setCurrentPage(p);
                  refreshItems(selectedBranchId, searchTerm, categoryFilter, p);
                }}
                className="h-8 text-xs border-white/10"
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={currentPage >= pages}
                onClick={() => {
                  const p = currentPage + 1;
                  setCurrentPage(p);
                  refreshItems(selectedBranchId, searchTerm, categoryFilter, p);
                }}
                className="h-8 text-xs border-white/10"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Stock Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-base font-bold text-white">
                {editingItem ? "✏️ Edit Stock Item" : "➕ Add Stock Item"}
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
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Item Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Paneer, Cheese, Tomato"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Category</label>
                  <input
                    type="text"
                    placeholder="e.g. Dairy, Spices, Vegetables"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Unit *</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="kg">kg (Kilogram)</option>
                    <option value="g">g (Gram)</option>
                    <option value="l">l (Liter)</option>
                    <option value="ml">ml (Milliliter)</option>
                    <option value="pcs">pcs (Pieces)</option>
                    <option value="box">box (Box/Packet)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Current Quantity</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.currentQuantity}
                    onChange={(e) =>
                      setFormData({ ...formData, currentQuantity: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Minimum Quantity</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.minQuantity}
                    onChange={(e) => setFormData({ ...formData, minQuantity: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Purchase Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.purchasePrice}
                    onChange={(e) =>
                      setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Supplier</label>
                  <select
                    value={formData.supplierId}
                    onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="NONE">No Supplier Selected</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} {s.company ? `(${s.company})` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="text-xs font-semibold text-zinc-300 block mb-1">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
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
                  disabled={formSubmitting}
                  className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs"
                >
                  {formSubmitting ? "Saving..." : editingItem ? "Update Item" : "Save Stock Item"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
