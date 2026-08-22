"use client";

import React, { useState } from "react";
import { ArrowDownLeft, Plus, History, CheckCircle2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addStockInAction, getStockInHistoryAction } from "../actions/stock-in";

interface StockInClientProps {
  stockItems: { id: string; name: string; unit: string; currentQuantity: number; purchasePrice: number }[];
  suppliers: { id: string; name: string; company?: string | null }[];
  initialHistory: any[];
}

export default function StockInClient({
  stockItems,
  suppliers,
  initialHistory,
}: StockInClientProps) {
  const [history, setHistory] = useState(initialHistory);

  const [formData, setFormData] = useState({
    stockItemId: stockItems[0]?.id || "",
    quantity: 1,
    purchasePrice: stockItems[0]?.purchasePrice || 0,
    supplierId: "NONE",
    invoiceNumber: "",
    notes: "",
  });

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleItemSelect = (itemId: string) => {
    const selected = stockItems.find((i) => i.id === itemId);
    setFormData({
      ...formData,
      stockItemId: itemId,
      purchasePrice: selected ? selected.purchasePrice : 0,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);

    try {
      const res = await addStockInAction(formData);
      if (res.error) {
        setMessage({ type: "error", text: res.error });
      } else {
        setMessage({ type: "success", text: "✅ Stock successfully added! Quantity updated." });
        setFormData({
          stockItemId: stockItems[0]?.id || "",
          quantity: 1,
          purchasePrice: stockItems[0]?.purchasePrice || 0,
          supplierId: "NONE",
          invoiceNumber: "",
          notes: "",
        });

        // Refresh recent Stock In history
        const updatedHistory = await getStockInHistoryAction();
        setHistory(updatedHistory);
      }
    } catch (err) {
      setMessage({ type: "error", text: "Failed to record Stock In entry." });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedItem = stockItems.find((i) => i.id === formData.stockItemId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Stock In Entry Form (Left Panel) */}
      <div className="lg:col-span-1 bg-zinc-900/80 border border-white/10 rounded-2xl p-6 space-y-6 shadow-xl h-fit">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ArrowDownLeft className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Record Stock In</h2>
            <p className="text-xs text-zinc-400">Increase stock quantity on purchase arrival</p>
          </div>
        </div>

        {message && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold ${
              message.type === "success"
                ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                : "bg-rose-500/10 border border-rose-500/30 text-rose-400"
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Select Stock Item *</label>
            <select
              required
              value={formData.stockItemId}
              onChange={(e) => handleItemSelect(e.target.value)}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              {stockItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} (Current: {item.currentQuantity} {item.unit})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-1">
                Quantity ({selectedItem?.unit || "unit"}) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-1">Purchase Price (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.purchasePrice}
                onChange={(e) => setFormData({ ...formData, purchasePrice: parseFloat(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Supplier</label>
            <select
              value={formData.supplierId}
              onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="NONE">No Supplier / Direct Purchase</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} {s.company ? `(${s.company})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Invoice / Bill Number</label>
            <input
              type="text"
              placeholder="e.g. INV-2026-889"
              value={formData.invoiceNumber}
              onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Notes / Remarks</label>
            <input
              type="text"
              placeholder="e.g. Fresh dairy batch delivery"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting || stockItems.length === 0}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 gap-2 rounded-xl"
          >
            <Plus className="h-4 w-4" /> {submitting ? "Processing..." : "+ Add Stock"}
          </Button>
        </form>
      </div>

      {/* Stock In Recent History (Right Panel) */}
      <div className="lg:col-span-2 bg-zinc-900/80 border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Recent Stock In Records</h3>
          </div>
          <span className="text-xs text-zinc-400">Latest 20 entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950/80 border-b border-white/10 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                <th className="p-3">Date</th>
                <th className="p-3">Stock Item</th>
                <th className="p-3">Qty Added</th>
                <th className="p-3">Stock Shift</th>
                <th className="p-3">Supplier</th>
                <th className="p-3">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-zinc-300">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No recent Stock In entries recorded yet.
                  </td>
                </tr>
              ) : (
                history.map((t) => (
                  <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-3 text-zinc-400 text-[11px]">
                      {new Date(t.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="p-3 font-semibold text-white">{t.stockItem?.name}</td>
                    <td className="p-3 font-bold text-emerald-400">
                      +{t.quantity} {t.stockItem?.unit}
                    </td>
                    <td className="p-3 text-zinc-400">
                      {t.quantityBefore} → <span className="text-white font-medium">{t.quantityAfter}</span> {t.stockItem?.unit}
                    </td>
                    <td className="p-3 text-zinc-400">{t.supplier ? t.supplier.name : "—"}</td>
                    <td className="p-3 text-zinc-400">{t.invoiceNumber || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
