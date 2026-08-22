"use client";

import React, { useState } from "react";
import { Truck, Plus, Phone, MapPin, Package, History, Edit2, Trash2, X, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  addSupplierAction,
  updateSupplierAction,
  deleteSupplierAction,
  getSuppliersAction,
  getSupplierPurchaseHistoryAction,
} from "../actions/suppliers";

interface SuppliersClientProps {
  initialSuppliers: any[];
  branches: { id: string; name: string }[];
}

export default function SuppliersClient({
  initialSuppliers,
  branches,
}: SuppliersClientProps) {
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id ?? "");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<any | null>(null);

  // History Modal State
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [selectedSupplierHistory, setSelectedSupplierHistory] = useState<{
    supplier: any;
    transactions: any[];
  } | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    mobile: "",
    address: "",
    itemsSupplied: "",
  });
  const [formError, setFormError] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);

  const refreshSuppliers = async (branchId = selectedBranchId) => {
    try {
      const data = await getSuppliersAction(branchId);
      setSuppliers(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleBranchChange = (branchId: string) => {
    setSelectedBranchId(branchId);
    refreshSuppliers(branchId);
  };

  const openAddModal = () => {
    setEditingSupplier(null);
    setFormData({
      name: "",
      company: "",
      mobile: "",
      address: "",
      itemsSupplied: "",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (supplier: any) => {
    setEditingSupplier(supplier);
    setFormData({
      name: supplier.name,
      company: supplier.company || "",
      mobile: supplier.mobile,
      address: supplier.address || "",
      itemsSupplied: supplier.itemsSupplied || "",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSubmitting(true);

    try {
      if (editingSupplier) {
        const res = await updateSupplierAction(editingSupplier.id, formData);
        if (res.error) {
          setFormError(res.error);
        } else {
          setIsModalOpen(false);
          refreshSuppliers();
        }
      } else {
        const res = await addSupplierAction({
          ...formData,
          branchId: selectedBranchId,
        });
        if (res.error) {
          setFormError(res.error);
        } else {
          setIsModalOpen(false);
          refreshSuppliers();
        }
      }
    } catch (err) {
      setFormError("Failed to save supplier.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete supplier "${name}"?`)) return;
    try {
      await deleteSupplierAction(id);
      refreshSuppliers();
    } catch (e) {
      console.error(e);
    }
  };

  const openHistoryModal = async (supplierId: string) => {
    setLoadingHistory(true);
    setHistoryModalOpen(true);
    try {
      const data = await getSupplierPurchaseHistoryAction(supplierId);
      setSelectedSupplierHistory(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingHistory(false);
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
          className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs gap-1.5 rounded-xl"
        >
          <Plus className="h-4 w-4" /> Add Supplier
        </Button>
      </div>

      {/* Supplier Cards Grid */}
      {suppliers.length === 0 ? (
        <div className="p-12 text-center bg-zinc-900/40 rounded-2xl border border-white/10">
          <Truck className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-white">No Suppliers Added</p>
          <p className="text-xs text-zinc-500 mt-1">Add your food, dairy, and ingredient suppliers to track purchase history.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {suppliers.map((s) => (
            <div
              key={s.id}
              className="bg-zinc-900/80 border border-white/10 rounded-2xl p-6 space-y-4 hover:border-zinc-700 transition-all shadow-xl flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                      <Truck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">{s.name}</h3>
                      {s.company && <p className="text-xs text-amber-400 font-medium">{s.company}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEditModal(s)}
                      className="h-8 w-8 p-0 text-zinc-400 hover:text-white"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(s.id, s.name)}
                      className="h-8 w-8 p-0 text-rose-400 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2 pt-2 text-xs text-zinc-300 border-t border-white/5">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Phone className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                    <span className="font-semibold text-white">{s.mobile}</span>
                  </div>

                  {s.address && (
                    <div className="flex items-start gap-2 text-zinc-400">
                      <MapPin className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{s.address}</span>
                    </div>
                  )}

                  {s.itemsSupplied && (
                    <div className="flex items-start gap-2 text-zinc-400">
                      <Package className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>Supplies: <strong className="text-zinc-200">{s.itemsSupplied}</strong></span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500 font-medium">
                  {s._count?.stockTransactions || 0} Purchase Orders
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openHistoryModal(s.id)}
                  className="h-8 text-xs border-white/10 text-amber-400 hover:bg-amber-500/10 gap-1 rounded-xl"
                >
                  <History className="h-3.5 w-3.5" /> Purchase History
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Supplier Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-base font-bold text-white">
                {editingSupplier ? "✏️ Edit Supplier" : "🏢 Add Supplier"}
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
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Supplier Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amul Dairy Depot / Rajesh Patel"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Company / Business Name</label>
                <input
                  type="text"
                  placeholder="e.g. Gujarat Milk Marketing Co."
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Mobile Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. +91 9876543210"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Address</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Plot 42, GIDC Commercial Zone, Anand"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">Items Supplied</label>
                <input
                  type="text"
                  placeholder="e.g. Milk, Paneer, Cheese, Butter"
                  value={formData.itemsSupplied}
                  onChange={(e) => setFormData({ ...formData, itemsSupplied: e.target.value })}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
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
                  {formSubmitting ? "Saving..." : editingSupplier ? "Update Supplier" : "Save Supplier"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supplier Purchase History Drawer / Modal */}
      {historyModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Purchase History — {selectedSupplierHistory?.supplier?.name}
                </h3>
                {selectedSupplierHistory?.supplier?.company && (
                  <p className="text-xs text-amber-400 font-medium">
                    {selectedSupplierHistory.supplier.company}
                  </p>
                )}
              </div>
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-white/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingHistory ? (
              <div className="p-8 text-center text-zinc-500 text-xs">Loading purchase history...</div>
            ) : !selectedSupplierHistory || selectedSupplierHistory.transactions.length === 0 ? (
              <div className="p-8 text-center text-zinc-500 text-xs">
                No purchase transactions recorded from this supplier yet.
              </div>
            ) : (
              <div className="max-h-96 overflow-y-auto space-y-3 pr-2">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-950/80 border-b border-white/10 text-[11px] font-bold text-zinc-400 uppercase">
                      <th className="p-3">Date</th>
                      <th className="p-3">Item</th>
                      <th className="p-3">Qty</th>
                      <th className="p-3">UnitPrice</th>
                      <th className="p-3">Total Cost</th>
                      <th className="p-3">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-xs text-zinc-300">
                    {selectedSupplierHistory.transactions.map((t) => (
                      <tr key={t.id}>
                        <td className="p-3 text-zinc-400 text-[11px]">
                          {new Date(t.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="p-3 font-semibold text-white">{t.stockItem?.name}</td>
                        <td className="p-3 font-bold text-emerald-400">
                          +{t.quantity} {t.stockItem?.unit}
                        </td>
                        <td className="p-3 text-zinc-300">₹{t.purchasePrice || 0}</td>
                        <td className="p-3 font-medium text-white">
                          ₹{((t.quantity || 0) * (t.purchasePrice || 0)).toLocaleString("en-IN")}
                        </td>
                        <td className="p-3 text-zinc-400">{t.invoiceNumber || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
