"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Coins,
  ArrowRight,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardClientProps {
  initialMetrics: {
    totalItems: number;
    inStockCount: number;
    lowStockCount: number;
    outOfStockCount: number;
    totalStockValue: number;
    lowStockAlerts: { id: string; name: string; remaining: number; unit: string; status: "LOW" | "OUT" }[];
    selectedBranchId?: string;
  };
  branches: { id: string; name: string }[];
  fetchMetricsAction: (branchId?: string) => Promise<any>;
}

export default function StockDashboardClient({
  initialMetrics,
  branches,
  fetchMetricsAction,
}: DashboardClientProps) {
  const [metrics, setMetrics] = useState(initialMetrics);
  const [selectedBranchId, setSelectedBranchId] = useState(initialMetrics.selectedBranchId || (branches[0]?.id ?? ""));
  const [loading, setLoading] = useState(false);

  const handleBranchChange = async (branchId: string) => {
    setSelectedBranchId(branchId);
    setLoading(true);
    try {
      const data = await fetchMetricsAction(branchId);
      setMetrics(data);
    } catch (e) {
      console.error("Error updating metrics:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Branch Selector Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-900/60 p-4 rounded-xl border border-white/10">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-5 w-5 text-amber-400" />
          <span className="text-sm font-semibold text-zinc-300">Selected Branch:</span>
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
            <span className="text-xs text-zinc-500">Default Branch</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link href="/dashboard/stock/in">
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white gap-1 text-xs">
              <ArrowDownLeft className="h-3.5 w-3.5" /> Stock In
            </Button>
          </Link>
          <Link href="/dashboard/stock/out">
            <Button size="sm" variant="outline" className="border-white/10 text-zinc-300 hover:bg-white/5 gap-1 text-xs">
              <ArrowUpRight className="h-3.5 w-3.5 text-rose-400" /> Stock Out
            </Button>
          </Link>
          <Link href="/dashboard/stock/items">
            <Button size="sm" className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold gap-1 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add Item
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Items */}
        <div className="bg-zinc-900/80 border border-white/10 rounded-2xl p-5 relative overflow-hidden group hover:border-zinc-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Total Items</span>
            <div className="h-8 w-8 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-300">
              <Package className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white">{metrics.totalItems}</h3>
            <p className="text-[10px] text-zinc-500 mt-1">Unique ingredients & stock items</p>
          </div>
        </div>

        {/* In Stock */}
        <div className="bg-zinc-900/80 border border-emerald-500/20 rounded-2xl p-5 relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-400">In Stock</span>
            <div className="h-8 w-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-emerald-400">{metrics.inStockCount}</h3>
            <p className="text-[10px] text-emerald-500/70 mt-1">Optimal quantity available</p>
          </div>
        </div>

        {/* Low Stock */}
        <div className="bg-zinc-900/80 border border-amber-500/20 rounded-2xl p-5 relative overflow-hidden group hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-400">Low Stock</span>
            <div className="h-8 w-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-amber-400">{metrics.lowStockCount}</h3>
            <p className="text-[10px] text-amber-500/70 mt-1">Near minimum threshold</p>
          </div>
        </div>

        {/* Out of Stock */}
        <div className="bg-zinc-900/80 border border-rose-500/20 rounded-2xl p-5 relative overflow-hidden group hover:border-rose-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-rose-400">Out of Stock</span>
            <div className="h-8 w-8 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
              <XCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-rose-400">{metrics.outOfStockCount}</h3>
            <p className="text-[10px] text-rose-500/70 mt-1">Requires immediate refill</p>
          </div>
        </div>

        {/* Total Stock Value */}
        <div className="bg-zinc-900/80 border border-purple-500/20 rounded-2xl p-5 relative overflow-hidden group hover:border-purple-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-purple-400">Total Stock Value</span>
            <div className="h-8 w-8 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
              <Coins className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-white">
              ₹{metrics.totalStockValue.toLocaleString("en-IN")}
            </h3>
            <p className="text-[10px] text-purple-400/70 mt-1">Valued at purchase price</p>
          </div>
        </div>
      </div>

      {/* Low Stock Alerts Section */}
      <div className="bg-zinc-900/70 border border-white/10 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">LOW STOCK ALERTS</h2>
              <p className="text-xs text-zinc-400">Items requiring immediate re-order or restock</p>
            </div>
          </div>
          <Link
            href="/dashboard/stock/in"
            className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
          >
            Restock Items <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {metrics.lowStockAlerts.length === 0 ? (
          <div className="p-8 text-center bg-zinc-950/40 rounded-xl border border-white/5">
            <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2 opacity-80" />
            <p className="text-sm font-semibold text-white">All Stock Levels Optimal!</p>
            <p className="text-xs text-zinc-500 mt-1">No items are currently below minimum thresholds.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {metrics.lowStockAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border flex items-center justify-between ${
                  alert.status === "OUT"
                    ? "bg-rose-950/20 border-rose-500/30 text-rose-300"
                    : "bg-amber-950/20 border-amber-500/30 text-amber-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                      alert.status === "OUT" ? "bg-rose-500/20 text-rose-400" : "bg-amber-500/20 text-amber-400"
                    }`}
                  >
                    {alert.status === "OUT" ? <XCircle className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{alert.name}</h4>
                    <p className="text-xs font-medium mt-0.5">
                      ⚠️ {alert.remaining} {alert.unit} remaining
                    </p>
                  </div>
                </div>
                <Link href="/dashboard/stock/in">
                  <Button size="sm" variant="ghost" className="h-8 text-xs hover:bg-white/10">
                    Restock
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
