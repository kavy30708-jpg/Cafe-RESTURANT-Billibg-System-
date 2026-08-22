"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Calendar,
  Building2,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Flame,
  Coins,
  Package,
  XCircle,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getStockReportsAction } from "../actions/reports";

interface ReportsClientProps {
  initialReports: any;
  branches: { id: string; name: string }[];
}

export default function StockReportsClient({
  initialReports,
  branches,
}: ReportsClientProps) {
  const [reports, setReports] = useState(initialReports);
  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id ?? "");

  const [period, setPeriod] = useState<"TODAY" | "7DAYS" | "30DAYS" | "CUSTOM">("TODAY");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);

  const refreshReports = async (
    branchId = selectedBranchId,
    p = period,
    start = startDate,
    end = endDate
  ) => {
    setLoading(true);
    try {
      const data = await getStockReportsAction({
        branchId,
        period: p,
        startDate: start,
        endDate: end,
      });
      setReports(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleBranchChange = (branchId: string) => {
    setSelectedBranchId(branchId);
    refreshReports(branchId, period, startDate, endDate);
  };

  const handlePeriodChange = (p: "TODAY" | "7DAYS" | "30DAYS" | "CUSTOM") => {
    setPeriod(p);
    if (p !== "CUSTOM") {
      refreshReports(selectedBranchId, p, "", "");
    }
  };

  const handleCustomDateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    refreshReports(selectedBranchId, "CUSTOM", startDate, endDate);
  };

  return (
    <div className="space-y-8">
      {/* Filters Bar */}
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

        {/* Time Period Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {(["TODAY", "7DAYS", "30DAYS", "CUSTOM"] as const).map((p) => (
            <Button
              key={p}
              size="sm"
              variant={period === p ? "default" : "outline"}
              onClick={() => handlePeriodChange(p)}
              className={`text-xs h-8 ${
                period === p
                  ? "bg-amber-500 text-zinc-950 font-bold hover:bg-amber-400"
                  : "border-white/10 text-zinc-300 hover:bg-white/5"
              }`}
            >
              {p === "TODAY" ? "Today" : p === "7DAYS" ? "7 Days" : p === "30DAYS" ? "30 Days" : "Custom"}
            </Button>
          ))}
        </div>
      </div>

      {/* Custom Date Form */}
      {period === "CUSTOM" && (
        <form onSubmit={handleCustomDateSubmit} className="bg-zinc-900/80 p-4 rounded-xl border border-white/10 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400 font-medium">From:</span>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-zinc-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400 font-medium">To:</span>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-zinc-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
            />
          </div>
          <Button type="submit" size="sm" className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs">
            Apply Date Filter
          </Button>
        </form>
      )}

      {/* Primary KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Purchases */}
        <div className="bg-zinc-900/80 border border-emerald-500/20 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400">Total Purchases</span>
            <div className="h-8 w-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-white">
              ₹{reports.totalPurchasesCost.toLocaleString("en-IN")}
            </h3>
            <p className="text-[10px] text-zinc-400 mt-1">Stock In valuation in selected period</p>
          </div>
        </div>

        {/* Total Stock Used */}
        <div className="bg-zinc-900/80 border border-amber-500/20 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-400">Total Stock Used</span>
            <div className="h-8 w-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
              <TrendingDown className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-white">
              ₹{reports.totalStockUsedCost.toLocaleString("en-IN")}
            </h3>
            <p className="text-[10px] text-zinc-400 mt-1">Kitchen & preparation usage</p>
          </div>
        </div>

        {/* Total Wastage */}
        <div className="bg-zinc-900/80 border border-rose-500/20 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-400">Total Wastage</span>
            <div className="h-8 w-8 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-rose-400">
              ₹{reports.totalWastageCost.toLocaleString("en-IN")}
            </h3>
            <p className="text-[10px] text-rose-400/70 mt-1">Expired, damaged & spoiled stock</p>
          </div>
        </div>

        {/* Current Stock Value */}
        <div className="bg-zinc-900/80 border border-purple-500/20 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-400">Current Stock Value</span>
            <div className="h-8 w-8 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
              <Coins className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-white">
              ₹{reports.currentStockValue.toLocaleString("en-IN")}
            </h3>
            <p className="text-[10px] text-purple-400/70 mt-1">Real-time inventory worth</p>
          </div>
        </div>
      </div>

      {/* Highlights Section (Most Used Ingredient & Low/Out Stock) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Most Used Ingredient Card */}
        <div className="bg-gradient-to-br from-amber-950/30 to-zinc-900 border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
            <div className="h-8 w-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Flame className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Most Used Ingredient</h3>
          </div>

          {reports.mostUsedIngredient ? (
            <div className="space-y-3">
              <h4 className="text-2xl font-extrabold text-amber-400">{reports.mostUsedIngredient.name}</h4>
              <div className="flex items-center justify-between text-xs bg-zinc-950/50 p-3 rounded-xl border border-white/5">
                <span className="text-zinc-400">Quantity Consumed:</span>
                <span className="font-bold text-white">
                  {reports.mostUsedIngredient.quantity} {reports.mostUsedIngredient.unit}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs bg-zinc-950/50 p-3 rounded-xl border border-white/5">
                <span className="text-zinc-400">Total Usage Value:</span>
                <span className="font-bold text-emerald-400">
                  ₹{reports.mostUsedIngredient.cost.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-zinc-500">
              No stock usage recorded for this period.
            </div>
          )}
        </div>

        {/* Low Stock Items List */}
        <div className="bg-zinc-900/80 border border-amber-500/20 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Low Stock Items ({reports.lowStockItemsCount})</h3>
            </div>
          </div>

          {reports.lowStockItemsList.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center p-6">No items currently low on stock.</p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {reports.lowStockItemsList.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between text-xs bg-zinc-950/60 p-2.5 rounded-xl border border-amber-500/20">
                  <span className="font-semibold text-white">{item.name}</span>
                  <span className="font-bold text-amber-400">
                    ⚠️ {item.currentQuantity} {item.unit} remaining
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Out of Stock Items List */}
        <div className="bg-zinc-900/80 border border-rose-500/20 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-rose-400" />
              <h3 className="text-sm font-bold text-white">Out of Stock Items ({reports.outOfStockItemsCount})</h3>
            </div>
          </div>

          {reports.outOfStockItemsList.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center p-6">No items currently out of stock.</p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {reports.outOfStockItemsList.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between text-xs bg-rose-950/20 p-2.5 rounded-xl border border-rose-500/20">
                  <span className="font-semibold text-white">{item.name}</span>
                  <span className="font-bold text-rose-400">🔴 Out of Stock</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
