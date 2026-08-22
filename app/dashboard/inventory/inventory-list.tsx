"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Trash2, Edit, AlertTriangle, Box, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createInventoryItem, updateInventoryItem, deleteInventoryItem, getInventoryItems } from "@/lib/validations/actions/inventory";

interface Supplier {
  id: string;
  name: string;
  company: string;
}

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  minStock: number;
  currentStock: number;
  expiryDate: string | null;
  status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "EXPIRED";
  supplierId: string | null;
  supplier?: Supplier | null;
  createdAt: Date;
}

interface InventoryListProps {
  initialItems: InventoryItem[];
  initialTotal: number;
  lowStockCount: number;
  suppliers: Supplier[];
}

export default function InventoryList({
  initialItems,
  initialTotal,
  lowStockCount,
  suppliers,
}: InventoryListProps) {
  const [items, setItems] = useState<InventoryItem[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [sortBy] = useState("createdAt-desc");
  const [isPending, startTransition] = useTransition();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "General",
    supplierId: "",
    quantity: 10,
    unit: "kg",
    purchasePrice: 5,
    sellingPrice: 10,
    minStock: 5,
    currentStock: 10,
    expiryDate: "",
    status: "IN_STOCK" as any,
  });

  const fetchItems = (newQuery = query, newStatus = statusFilter, newPage = page, newSort = sortBy) => {
    startTransition(async () => {
      const res = await getInventoryItems(newQuery, newStatus, "all", newPage, 10, newSort);
      setItems(res.items as any);
      setTotal(res.total);
    });
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setPage(1);
    fetchItems(val, statusFilter, 1, sortBy);
  };

  const handleStatusFilter = (val: string) => {
    setStatusFilter(val);
    setPage(1);
    fetchItems(query, val, 1, sortBy);
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      category: "Ingredients",
      supplierId: suppliers[0]?.id || "",
      quantity: 20,
      unit: "kg",
      purchasePrice: 10,
      sellingPrice: 18,
      minStock: 5,
      currentStock: 20,
      expiryDate: "",
      status: "IN_STOCK",
    });
    setModalOpen(true);
  };

  const openEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      supplierId: item.supplierId || "",
      quantity: item.quantity,
      unit: item.unit,
      purchasePrice: item.purchasePrice,
      sellingPrice: item.sellingPrice,
      minStock: item.minStock,
      currentStock: item.currentStock,
      expiryDate: item.expiryDate ? new Date(item.expiryDate).toISOString().split("T")[0] : "",
      status: item.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        ...formData,
        quantity: Number(formData.quantity),
        purchasePrice: Number(formData.purchasePrice),
        sellingPrice: Number(formData.sellingPrice),
        minStock: Number(formData.minStock),
        currentStock: Number(formData.currentStock),
      };

      const res = editingItem
        ? await updateInventoryItem(editingItem.id, payload)
        : await createInventoryItem(payload);

      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(res?.message);
        setModalOpen(false);
        fetchItems();
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}" from inventory?`)) return;
    startTransition(async () => {
      const res = await deleteInventoryItem(id);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(res?.message);
        fetchItems();
      }
    });
  };

  const totalPages = Math.ceil(total / 10) || 1;

  const getStatusBadge = (status: string, currentStock: number, minStock: number) => {
    if (currentStock <= 0 || status === "OUT_OF_STOCK") {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-500/10 text-red-400 border border-red-500/20 inline-flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" /> Out of Stock
        </span>
      );
    }
    if (currentStock <= minStock || status === "LOW_STOCK") {
      return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-400 border border-amber-500/20 inline-flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" /> Low Stock
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 inline-flex items-center gap-1">
        <CheckCircle2 className="h-3 w-3" /> In Stock
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20">
            <Box className="h-3.5 w-3.5 text-purple-400" /> Module 2 &bull; Stock Control
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Inventory Management</h1>
          <p className="text-xs text-zinc-400">Track raw ingredients, stock levels, suppliers, and purchase pricing.</p>
        </div>

        <Button onClick={openCreateModal} className="purple-blue-gradient text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Add Inventory Item
        </Button>
      </div>

      {/* Low Stock Warning Alert */}
      {lowStockCount > 0 && (
        <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/10 flex items-center justify-between">
          <div className="flex items-center gap-3 text-amber-300 text-xs">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
            <span><strong>Attention Needed:</strong> {lowStockCount} inventory items have reached minimum stock levels or are out of stock.</span>
          </div>
          <Button onClick={() => handleStatusFilter("LOW_STOCK")} variant="ghost" className="text-xs text-amber-400 hover:bg-amber-500/20">
            Filter Low Stock
          </Button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card p-4 rounded-xl border border-white/5">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            value={query}
            onChange={handleSearch}
            placeholder="Search items, category, unit..."
            className="pl-9 bg-zinc-900/60 border-white/10 text-xs text-white rounded-xl focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {["all", "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"].map((st) => (
            <button
              key={st}
              onClick={() => handleStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st
                  ? "bg-purple-500 text-white"
                  : "bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10"
              }`}
            >
              {st === "all" ? "All Items" : st.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Items Table */}
      <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/80 text-zinc-400 uppercase font-bold text-[10px] border-b border-white/5">
              <tr>
                <th className="p-4">Item Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Supplier</th>
                <th className="p-4">Current Stock</th>
                <th className="p-4">Unit Price</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-zinc-300">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-500 italic">
                    No inventory items match your search.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 font-semibold text-white">
                      <div>{item.name}</div>
                      <span className="text-[10px] text-zinc-500 font-normal">Min stock: {item.minStock} {item.unit}</span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[10px] font-bold">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-4 text-zinc-400">
                      {item.supplier ? item.supplier.company : "N/A"}
                    </td>
                    <td className="p-4 font-bold text-white">
                      {item.currentStock} <span className="text-zinc-500 font-normal">{item.unit}</span>
                    </td>
                    <td className="p-4 font-semibold text-emerald-400">
                      ${item.purchasePrice.toFixed(2)}
                    </td>
                    <td className="p-4">
                      {getStatusBadge(item.status, item.currentStock, item.minStock)}
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <Button onClick={() => openEditModal(item)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-400 hover:text-white">
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button onClick={() => handleDelete(item.id, item.name)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-400 hover:text-red-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-white/5 flex items-center justify-between text-xs text-zinc-400">
          <span>Showing Page {page} of {totalPages} ({total} Total Items)</span>
          <div className="flex items-center gap-2">
            <Button
              disabled={page <= 1 || isPending}
              onClick={() => { setPage(page - 1); fetchItems(query, statusFilter, page - 1); }}
              variant="outline"
              size="sm"
              className="bg-zinc-900 border-white/10 text-white hover:bg-white/5 h-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              disabled={page >= totalPages || isPending}
              onClick={() => { setPage(page + 1); fetchItems(query, statusFilter, page + 1); }}
              variant="outline"
              size="sm"
              className="bg-zinc-900 border-white/10 text-white hover:bg-white/5 h-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Add / Edit Inventory Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card w-full max-w-lg p-6 rounded-2xl border border-white/10 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="text-base font-bold text-white">
                  {editingItem ? "Edit Inventory Item" : "Add Inventory Item"}
                </h3>
                <button onClick={() => setModalOpen(false)} className="text-zinc-500 hover:text-white">&times;</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Item Name</label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Organic Mozzarella Cheese"
                    className="bg-zinc-900 border-white/10 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Category</label>
                    <Input
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="e.g. Dairy, Spices, Bakery"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Supplier</label>
                    <select
                      value={formData.supplierId}
                      onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs"
                    >
                      <option value="">No Supplier Selected</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>{s.company} ({s.name})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Current Stock</label>
                    <Input
                      type="number"
                      required
                      value={formData.currentStock}
                      onChange={(e) => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Min Alert Stock</label>
                    <Input
                      type="number"
                      required
                      value={formData.minStock}
                      onChange={(e) => setFormData({ ...formData, minStock: Number(e.target.value) })}
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Unit</label>
                    <Input
                      required
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      placeholder="kg, liters, pcs"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Purchase Price ($)</label>
                    <Input
                      type="number"
                      step="0.01"
                      required
                      value={formData.purchasePrice}
                      onChange={(e) => setFormData({ ...formData, purchasePrice: Number(e.target.value) })}
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Selling Price ($)</label>
                    <Input
                      type="number"
                      step="0.01"
                      required
                      value={formData.sellingPrice}
                      onChange={(e) => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-white/5 pt-4">
                  <Button type="button" onClick={() => setModalOpen(false)} variant="ghost" className="text-zinc-400">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending} className="purple-blue-gradient text-white">
                    {isPending ? "Saving..." : editingItem ? "Update Item" : "Save Item"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
