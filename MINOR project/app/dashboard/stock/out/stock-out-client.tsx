"use client";

import React, { useState } from "react";
import { ArrowUpRight, History, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addStockOutAction, getStockOutHistoryAction } from "../actions/stock-out";
import { StockTransactionReason } from "@prisma/client";

interface StockOutClientProps {
  stockItems: { id: string; name: string; unit: string; currentQuantity: number }[];
  initialHistory: any[];
}

const reasonLabels: { key: StockTransactionReason; label: string }[] = [
  { key: "KITCHEN_USAGE", label: "🍳 Kitchen Usage" },
  { key: "WASTAGE", label: "🗑️ Wastage" },
  { key: "DAMAGED", label: "💥 Damaged" },
  { key: "EXPIRED", label: "⌛ Expired" },
  { key: "MANUAL_ADJUSTMENT", label: "🔧 Manual Adjustment" },
];

export default function StockOutClient({
  stockItems,
  initialHistory,
}: StockOutClientProps) {
  const [history, setHistory] = useState(initialHistory);

  const [formData, setFormData] = useState<{
    stockItemId: string;
    quantity: number;
    reason: StockTransactionReason;
    notes: string;
  }>({
    stockItemId: stockItems[0]?.id || "",
    quantity: 1,
    reason: "KITCHEN_USAGE",
    notes: "",
  });

  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);

    try {
      const res = await addStockOutAction(formData);
      if (res.error) {
        setMessage({ type: "error", text: res.error });
      } else {
        setMessage({ type: "success", text: "✅ Stock deduction recorded! Quantity reduced." });
        setFormData({
          stockItemId: stockItems[0]?.id || "",
          quantity: 1,
          reason: "KITCHEN_USAGE",
          notes: "",
        });

        // Refresh recent Stock Out history
        const updatedHistory = await getStockOutHistoryAction();
        setHistory(updatedHistory);
      }
    } catch (err) {
      setMessage({ type: "error", text: "Failed to record Stock Out entry." });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedItem = stockItems.find((i) => i.id === formData.stockItemId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Stock Out Entry Form (Left Panel) */}
      <div className="lg:col-span-1 bg-zinc-900/80 border border-white/10 rounded-2xl p-6 space-y-6 shadow-xl h-fit">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <ArrowUpRight className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Record Stock Out</h2>
            <p className="text-xs text-zinc-400">Deduct stock for usage, wastage or damage</p>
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
              onChange={(e) => setFormData({ ...formData, stockItemId: e.target.value })}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500"
            >
              {stockItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} (Current: {item.currentQuantity} {item.unit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">
              Deduction Reason *
            </label>
            <select
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value as StockTransactionReason })}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            >
              {reasonLabels.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">
              Quantity to Deduct ({selectedItem?.unit || "unit"}) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
            {selectedItem && formData.quantity > selectedItem.currentQuantity && (
              <p className="text-[11px] text-rose-400 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> Quantity exceeds current available stock ({selectedItem.currentQuantity} {selectedItem.unit}).
              </p>
            )}
          </div>

          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-1">Notes / Remarks</label>
            <input
              type="text"
              placeholder="e.g. Spoiled during evening service preparation"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <Button
            type="submit"
            disabled={submitting || stockItems.length === 0}
            className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs py-2.5 gap-2 rounded-xl"
          >
            <ArrowUpRight className="h-4 w-4" /> {submitting ? "Processing..." : "Deduct Stock"}
          </Button>
        </form>
      </div>

      {/* Stock Out Recent History (Right Panel) */}
      <div className="lg:col-span-2 bg-zinc-900/80 border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-rose-400" />
            <h3 className="text-base font-bold text-white">Recent Stock Out Records</h3>
          </div>
          <span className="text-xs text-zinc-400">Latest 20 entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950/80 border-b border-white/10 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                <th className="p-3">Date</th>
                <th className="p-3">Stock Item</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Qty Deducted</th>
                <th className="p-3">Stock Shift</th>
                <th className="p-3">User</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-zinc-300">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No recent Stock Out entries recorded yet.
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
                    <td className="p-3">
                      <span className="px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-300 text-[10px] font-semibold border border-white/5">
                        {t.reason.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-rose-400">
                      -{t.quantity} {t.stockItem?.unit}
                    </td>
                    <td className="p-3 text-zinc-400">
                      {t.quantityBefore} → <span className="text-white font-medium">{t.quantityAfter}</span> {t.stockItem?.unit}
                    </td>
                    <td className="p-3 text-zinc-400">{t.userName || "Staff"}</td>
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
