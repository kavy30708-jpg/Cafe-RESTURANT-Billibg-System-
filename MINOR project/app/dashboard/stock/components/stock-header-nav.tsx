"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ArrowDownLeft,
  ArrowUpRight,
  Truck,
  BookOpen,
  History,
  BarChart3,
} from "lucide-react";

const stockNavItems = [
  { href: "/dashboard/stock", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/stock/items", label: "Stock Items", icon: Package },
  { href: "/dashboard/stock/in", label: "Stock In", icon: ArrowDownLeft },
  { href: "/dashboard/stock/out", label: "Stock Out", icon: ArrowUpRight },
  { href: "/dashboard/stock/suppliers", label: "Suppliers", icon: Truck },
  { href: "/dashboard/stock/recipes", label: "Recipes", icon: BookOpen },
  { href: "/dashboard/stock/history", label: "History", icon: History },
  { href: "/dashboard/stock/reports", label: "Reports", icon: BarChart3 },
];

export default function StockHeaderNav() {
  const pathname = usePathname();

  return (
    <div className="space-y-6 mb-8">
      {/* Presentation Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-950/40 via-purple-950/30 to-zinc-900 border border-amber-500/20 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
        <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none">
          <Package className="h-48 w-48 text-amber-400" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-widest mb-2">
              <span>📦 MODULE 3</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              STOCK MANAGEMENT SYSTEM
            </h1>
            <p className="text-xs md:text-sm text-zinc-400 mt-1 max-w-xl">
              Real-time inventory tracking, multi-branch supplier management, automated kitchen recipe deduction, and comprehensive stock audit logs.
            </p>
          </div>
        </div>
      </div>

      {/* Module 3 Internal Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none border-b border-white/10">
        {stockNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/dashboard/stock"
              ? pathname === "/dashboard/stock"
              : pathname.startsWith(item.href);

          return (
            <Link key={item.href} href={item.href} className="shrink-0">
              <span
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-lg shadow-amber-500/5"
                    : "text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-amber-400" : "text-zinc-500"}`} />
                <span>{item.label}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
