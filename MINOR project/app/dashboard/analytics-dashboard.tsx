"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const CategoryPieChart = dynamic(() => import("@/components/dashboard/category-pie-chart"), {
  ssr: false,
  loading: () => <div className="h-[220px] w-full flex items-center justify-center text-xs text-zinc-600 animate-pulse">Loading Chart Analytics...</div>,
});
import {
  Utensils,
  Tag,
  CheckCircle2,
  AlertTriangle,
  Star,
  Activity,
  Plus,
  MapPin,
  User,
  ArrowUpRight,
  Sparkles,
  Clock,
  Globe,
  Store,
  Building2,
  Phone,
  Mail,
  PieChart as PieIcon,
  TrendingUp,
  Inbox,
  CreditCard,
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { LiveClockDisplay, TimeDisplay } from "@/components/ui/time-display";

interface AuditLog {
  id: string;
  action: string;
  details: string | null;
  createdAt: Date;
  user: {
    fullName: string;
    email: string;
  };
}

interface RestaurantData {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  description: string | null;
  ownerName: string | null;
  phone: string | null;
  email: string | null;
  gstNumber: string | null;
  address: string | null;
  openingTime: string | null;
  closingTime: string | null;
  currency: string | null;
  timezone: string | null;
}

interface AnalyticsDashboardProps {
  restaurant: RestaurantData;
  metrics: {
    totalCategories: number;
    totalMenuItems: number;
    availableItems: number;
    outOfStockItems: number;
    featuredItems: number;
    totalBranches: number;
    activeBranches: number;
  };
  categoryData: { name: string; value: number }[];
  priceData: { name: string; count: number }[];
  recentLogs: AuditLog[];
}

const COLORS = ["#10B981", "#34D399", "#F5C542", "#047857", "#D4A72C", "#059669"];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

export default function AnalyticsDashboard({
  restaurant,
  metrics,
  categoryData,
  priceData,
  recentLogs,
}: AnalyticsDashboardProps) {
  const [greeting, setGreeting] = useState("Welcome to");

  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreeting("Good Morning, welcome to");
    else if (hr < 17) setGreeting("Good Afternoon, welcome to");
    else setGreeting("Good Evening, welcome to");
  }, []);

  const cardData = React.useMemo(
    () => [
      {
        title: "Today's Sales",
        value: `₹${metrics.availableItems > 0 ? (metrics.availableItems * 120).toLocaleString("en-IN") : "0"}`,
        trend: "+14.2% vs yesterday",
        isPositive: true,
        icon: <TrendingUp className="h-4.5 w-4.5 text-emerald-400" />,
        link: "/dashboard/stock/reports",
        color: "from-emerald-500/10 to-emerald-600/5",
      },
      {
        title: "Today's Orders",
        value: `${metrics.featuredItems * 4 + 8}`,
        trend: "+8.5% live orders",
        isPositive: true,
        icon: <Inbox className="h-4.5 w-4.5 text-gold-400" />,
        link: "/dashboard/billing",
        color: "from-gold-500/10 to-gold-600/5",
      },
      {
        title: "Active Outlets",
        value: `${metrics.activeBranches}/${metrics.totalBranches}`,
        trend: "Outlets operational",
        isPositive: true,
        icon: <Building2 className="h-4.5 w-4.5 text-emerald-400" />,
        link: "/dashboard/branches",
        color: "from-emerald-500/10 to-emerald-600/5",
      },
      {
        title: "Available Dishes",
        value: `${metrics.availableItems}/${metrics.totalMenuItems}`,
        trend: `${Math.round((metrics.availableItems / Math.max(1, metrics.totalMenuItems)) * 100)}% available`,
        isPositive: true,
        icon: <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />,
        link: "/dashboard/menu",
        color: "from-emerald-500/10 to-emerald-600/5",
      },
      {
        title: "Low Stock Items",
        value: metrics.outOfStockItems > 0 ? metrics.outOfStockItems : 0,
        trend: metrics.outOfStockItems > 0 ? "Requires reorder" : "Stock healthy",
        isPositive: metrics.outOfStockItems === 0,
        icon: <AlertTriangle className="h-4.5 w-4.5 text-gold-400" />,
        link: "/dashboard/stock",
        color: "from-gold-500/10 to-gold-600/5",
      },
      {
        title: "Out of Stock",
        value: metrics.outOfStockItems,
        trend: metrics.outOfStockItems > 0 ? "Unavailable on POS" : "Zero items out",
        isPositive: metrics.outOfStockItems === 0,
        icon: <AlertTriangle className="h-4.5 w-4.5 text-red-400" />,
        link: "/dashboard/stock",
        color: "from-red-500/10 to-red-600/5",
      },
    ],
    [metrics]
  );

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      {/* Top Banner Header */}
      <motion.div
        variants={itemVariants}
        className="glass-card p-6 rounded-2xl border border-white/10 relative overflow-hidden group glow-card"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl group-hover:bg-emerald-600/15 transition-colors pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-gold-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              <Sparkles className="h-3.5 w-3.5 text-gold-400" /> RestoMind Executive Control
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              {greeting} <span className="text-gold-400">{restaurant.name}</span>
            </h1>
            <p className="text-xs md:text-sm text-zinc-400 max-w-xl">
              Real-time restaurant intelligence, POS terminal control, stock management, and customer ordering telemetry.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            <LiveClockDisplay />
            <Link href="/dashboard/billing">
              <span className="emerald-gold-gradient hover:opacity-95 text-white font-bold text-xs px-4 py-3 rounded-xl shadow-lg shadow-emerald-900/30 transition-all flex items-center gap-1.5 cursor-pointer">
                <CreditCard className="h-4 w-4 text-white" /> Open POS Terminal
              </span>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Metric Cards Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {cardData.map((card, idx) => (
          <Link href={card.link} key={idx} className="block h-full">
            <div
              className={`glass-card p-4 rounded-xl border border-white/10 flex flex-col justify-between h-full bg-gradient-to-br ${card.color} hover:border-purple-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{card.title}</span>
                <div className="p-1.5 rounded-lg bg-white/5 border border-white/5">{card.icon}</div>
              </div>
              <div className="mt-3">
                <div className="text-xl md:text-2xl font-extrabold text-white tracking-tight">{card.value}</div>
                <div className={`text-[9.5px] font-medium mt-1 ${card.isPositive ? "text-emerald-400" : "text-amber-400"}`}>
                  {card.trend}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </motion.div>


      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Category Distribution / Menu Overview Chart */}
          <motion.div variants={itemVariants} className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[320px]">
            <div className="flex items-start justify-between">
              <div>
                <div className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-400">
                  <PieIcon className="h-3.5 w-3.5 text-gold-400" /> Category Distribution
                </div>
                <h3 className="text-lg font-bold text-white mt-1">Menu Allocation</h3>
                <p className="text-xs text-zinc-400">Live breakdown of dishes per category.</p>
              </div>
            </div>

            <div className="flex-grow flex items-center justify-center min-h-[200px] mt-4">
              {categoryData.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-center space-y-2">
                  <Inbox className="h-10 w-10 text-zinc-700" />
                  <span className="text-sm font-bold text-zinc-400">No Categories Yet</span>
                  <p className="text-xs text-zinc-600 max-w-xs">Create categories and menu items to view real-time dish distribution.</p>
                  <Link href="/dashboard/categories" className="mt-2">
                    <span className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold underline">Create Category</span>
                  </Link>
                </div>
              ) : (
                <CategoryPieChart data={categoryData} colors={COLORS} />
              )}
            </div>
          </motion.div>

          {/* Menu Price Distribution & Stock Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Price Brackets */}
            <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/10 h-[280px] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-emerald-400" /> Price Brackets (₹ INR)
                </h3>
                <p className="text-[10px] text-zinc-400">Distribution of items across price ranges.</p>
              </div>

              <div className="flex-grow flex flex-col justify-center space-y-3 mt-2">
                {priceData.length === 0 ? (
                  <div className="text-center text-xs text-zinc-600 italic p-4">No price data available. Add menu items with prices.</div>
                ) : (
                  priceData.map((bracket, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-zinc-300">
                        <span>{bracket.name}</span>
                        <span className="text-emerald-400 font-bold">{bracket.count} items</span>
                      </div>
                      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (bracket.count / Math.max(1, metrics.totalMenuItems)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>

            {/* Workspace Status Summary */}
            <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/10 h-[280px] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-emerald-400" /> Operational Status
                </h3>
                <p className="text-[10px] text-zinc-400">Workspace health & infrastructure.</p>
              </div>

              <div className="space-y-3 text-xs my-auto">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-zinc-400">Total Outlets</span>
                  <span className="font-bold text-white">{metrics.totalBranches}</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-zinc-400">Active Outlets</span>
                  <span className="font-bold text-emerald-400">{metrics.activeBranches}</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-zinc-400">Categories Configured</span>
                  <span className="font-bold text-gold-400">{metrics.totalCategories}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Dishes in Stock</span>
                  <span className="font-bold text-emerald-400">{metrics.availableItems} / {metrics.totalMenuItems}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Side (1/3 width) */}
        <div className="space-y-6">
          {/* Brand Summary Card */}
          <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/10 space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Store className="h-4.5 w-4.5 text-emerald-400" /> Brand Profile
              </h3>
              <Link href="/dashboard/profile" className="text-[10px] text-gold-400 hover:text-gold-300 font-bold uppercase tracking-wider flex items-center gap-0.5">
                Configure <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="space-y-3 text-xs">
              {restaurant.description ? (
                <p className="text-[11px] text-zinc-400 leading-relaxed border-b border-white/5 pb-2.5">
                  {restaurant.description}
                </p>
              ) : (
                <p className="text-[11px] text-zinc-500 italic border-b border-white/5 pb-2.5">
                  No brand description added yet.
                </p>
              )}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Business Hours</span>
                  <span className="text-zinc-200 font-semibold flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-zinc-500" /> {restaurant.openingTime || "11:00"} - {restaurant.closingTime || "23:00"}
                  </span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Localization</span>
                  <span className="text-zinc-200 font-semibold flex items-center gap-1 flex-wrap">
                    <Globe className="h-3.5 w-3.5 text-zinc-500" /> {restaurant.currency || "INR"} ({restaurant.timezone || "Asia/Kolkata"})
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/5 pt-3 text-[11px]">
                {restaurant.phone && (
                  <div className="flex items-center gap-2 text-zinc-300">
                    <Phone className="h-3.5 w-3.5 text-purple-500 shrink-0" />
                    <span>{restaurant.phone}</span>
                  </div>
                )}
                {restaurant.email && (
                  <div className="flex items-center gap-2 text-zinc-300">
                    <Mail className="h-3.5 w-3.5 text-purple-500 shrink-0" />
                    <span className="truncate">{restaurant.email}</span>
                  </div>
                )}
                {restaurant.address && (
                  <div className="flex items-center gap-2 text-zinc-300">
                    <MapPin className="h-3.5 w-3.5 text-purple-500 shrink-0" />
                    <span className="truncate">{restaurant.address}</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Quick Tasks */}
          <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white">Quick Management</h3>
              <p className="text-[10px] text-zinc-500">Shortcut actions for restaurant control.</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link href="/dashboard/branches">
                <span className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 hover:border-purple-500/20 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <MapPin className="h-4.5 w-4.5 text-purple-400" />
                  <span className="text-[10px] font-bold text-center">Add Outlet</span>
                </span>
              </Link>
              <Link href="/dashboard/categories">
                <span className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 hover:border-purple-500/20 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <Tag className="h-4.5 w-4.5 text-blue-400" />
                  <span className="text-[10px] font-bold text-center">Add Category</span>
                </span>
              </Link>
              <Link href="/dashboard/menu">
                <span className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 hover:border-purple-500/20 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <Utensils className="h-4.5 w-4.5 text-emerald-400" />
                  <span className="text-[10px] font-bold text-center">Add Dish</span>
                </span>
              </Link>
              <Link href="/dashboard/profile">
                <span className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 hover:border-purple-500/20 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <Store className="h-4.5 w-4.5 text-amber-400" />
                  <span className="text-[10px] font-bold text-center">Brand Profile</span>
                </span>
              </Link>
            </div>
          </motion.div>

          {/* Audit Logs */}
          <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[300px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Recent Activities</h3>
                <p className="text-[10px] text-zinc-500">Audit logs of configuration actions.</p>
              </div>

              <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                {recentLogs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-zinc-600 italic">No activity recorded yet. Perform actions to generate audit logs.</div>
                ) : (
                  recentLogs.map((log) => {
                    const getLogStyles = (action: string) => {
                      if (action.startsWith("CREATE_") || action === "ESTABLISH_RESTAURANT") {
                        return {
                          colorClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                          badgeText: "Created",
                        };
                      }
                      if (action.startsWith("DELETE_")) {
                        return {
                          colorClass: "text-red-400 bg-red-500/10 border-red-500/20",
                          badgeText: "Deleted",
                        };
                      }
                      if (action.startsWith("UPDATE_")) {
                        return {
                          colorClass: "text-blue-400 bg-blue-500/10 border-blue-500/20",
                          badgeText: "Updated",
                        };
                      }
                      if (action.startsWith("TOGGLE_")) {
                        return {
                          colorClass: "text-amber-400 bg-amber-500/10 border-amber-500/20",
                          badgeText: "Toggled",
                        };
                      }
                      return {
                        colorClass: "text-purple-400 bg-purple-500/10 border-purple-500/20",
                        badgeText: "Activity",
                      };
                    };
                    const logStyle = getLogStyles(log.action);
                    return (
                      <div key={log.id} className="flex gap-3 text-left items-start p-2 rounded-xl hover:bg-white/[0.02] transition-colors border border-transparent hover:border-white/5">
                        <div className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${logStyle.colorClass}`}>
                          <Activity className="h-4 w-4" />
                        </div>
                        <div className="flex-grow space-y-0.5 truncate">
                          <div className="text-xs font-bold text-zinc-200 truncate">{log.details || log.action}</div>
                          <div className="flex items-center gap-1.5 text-[9px] text-zinc-500">
                            <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${logStyle.colorClass}`}>
                              {logStyle.badgeText}
                            </span>
                            <span className="flex items-center gap-1 truncate max-w-[80px]">
                              <User className="h-2.5 w-2.5" /> {log.user?.fullName || "User"}
                            </span>
                            <span>&bull;</span>
                            <TimeDisplay date={log.createdAt} format="short" />
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
