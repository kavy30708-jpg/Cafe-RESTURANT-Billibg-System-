"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BarChart3, TrendingUp, DollarSign, Package, AlertTriangle, Users, Award, Download, Calendar } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell } from "recharts";
import { motion } from "framer-motion";
import { getReportsData } from "@/lib/validations/actions/reports";

interface ReportsData {
  salesData: { label: string; revenue: number; orders: number }[];
  totalRevenue: number;
  totalOrdersCount: number;
  inventoryValuation: number;
  lowStockItemsCount: number;
  netProfit: number;
  grossExpenses: number;
  bestSellers: { name: string; quantity: number; revenue: number }[];
  customerMetrics: { totalCustomers: number; avgSpend: number };
}

interface ReportsViewProps {
  initialReportsData: ReportsData;
}

export default function ReportsView({ initialReportsData }: ReportsViewProps) {
  const [data, setData] = useState<ReportsData>(initialReportsData);
  const [timeframe, setTimeframe] = useState<"daily" | "monthly" | "yearly">("daily");
  const [isPending, startTransition] = useTransition();

  const handleTimeframe = (tf: "daily" | "monthly" | "yearly") => {
    setTimeframe(tf);
    startTransition(async () => {
      const res = await getReportsData(tf);
      setData(res);
    });
  };

  const handleExportCSV = () => {
    const headers = ["Label", "Revenue ($)", "Orders Count"];
    const rows = data.salesData.map((d) => [d.label, d.revenue, d.orders]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `RestroMind_Sales_Report_${timeframe}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20">
            <BarChart3 className="h-3.5 w-3.5 text-purple-400" /> Module 2 &bull; Financial Analytics
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Financial Reports & Profitability</h1>
          <p className="text-xs text-zinc-400">Deep-dive insights across sales periods, profit & loss analysis, inventory valuation, and top-selling dishes.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 glass-card p-1 rounded-xl border border-white/5">
            {(["daily", "monthly", "yearly"] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => handleTimeframe(tf)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors ${
                  timeframe === tf ? "bg-purple-500 text-white" : "text-zinc-400 hover:text-white"
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          <Button onClick={handleExportCSV} className="purple-blue-gradient text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg shrink-0">
            <Download className="mr-1.5 h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      {/* Summary KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-white/5 bg-gradient-to-br from-purple-500/10 to-purple-600/5">
          <div className="flex items-center justify-between text-zinc-400 text-[10px] font-extrabold uppercase">
            <span>Gross Sales Revenue</span>
            <DollarSign className="h-4 w-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">${data.totalRevenue.toFixed(2)}</div>
          <div className="text-[10px] text-purple-400 mt-1">{data.totalOrdersCount} Completed Sales</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5">
          <div className="flex items-center justify-between text-zinc-400 text-[10px] font-extrabold uppercase">
            <span>Estimated Net Profit</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2">${data.netProfit.toFixed(2)}</div>
          <div className="text-[10px] text-zinc-500 mt-1">Expenses: ${data.grossExpenses.toFixed(2)}</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 bg-gradient-to-br from-blue-500/10 to-blue-600/5">
          <div className="flex items-center justify-between text-zinc-400 text-[10px] font-extrabold uppercase">
            <span>Inventory Stock Value</span>
            <Package className="h-4 w-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">${data.inventoryValuation.toFixed(2)}</div>
          <div className="text-[10px] text-amber-400 mt-1">{data.lowStockItemsCount} Items Low / Out</div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 bg-gradient-to-br from-indigo-500/10 to-indigo-600/5">
          <div className="flex items-center justify-between text-zinc-400 text-[10px] font-extrabold uppercase">
            <span>Customer Lifetime Value</span>
            <Users className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white mt-2">${data.customerMetrics.avgSpend.toFixed(2)}</div>
          <div className="text-[10px] text-zinc-400 mt-1">Avg Spend Across {data.customerMetrics.totalCustomers} Diners</div>
        </div>
      </div>

      {/* Main Charts Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart (2/3 width) */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-white/5 h-[360px] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Revenue & Orders Breakdown ({timeframe})</h3>
              <p className="text-[10px] text-zinc-500">Comparative trend analysis across sales periods.</p>
            </div>
          </div>

          <div className="flex-grow min-h-[220px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="label" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: "#09090b", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px" }}
                  itemStyle={{ color: "#a855f7", fontSize: "11px" }}
                />
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="revenue" stroke="#a855f7" strokeWidth={2.5} fillOpacity={1} fill="url(#salesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best Selling Dishes (1/3 width) */}
        <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Top Performing Dishes</h3>
            <p className="text-[10px] text-zinc-500">Highest sales velocity menu items.</p>
          </div>

          <div className="space-y-3.5 my-4">
            {data.bestSellers.length === 0 ? (
              <div className="text-zinc-500 italic text-xs text-center p-4">No sales items logged.</div>
            ) : (
              data.bestSellers.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0">
                  <div>
                    <div className="font-bold text-xs text-white">#{idx + 1} {item.name}</div>
                    <div className="text-[10px] text-zinc-500">{item.quantity} Orders Sold</div>
                  </div>
                  <div className="text-right font-extrabold text-emerald-400 text-xs">
                    ${item.revenue.toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
