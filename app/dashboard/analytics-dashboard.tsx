"use client";

import React, { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";
import { Utensils, Tag, CheckCircle2, AlertTriangle, Star, Activity, Plus, MapPin, User, ArrowUpRight, Shield, Zap, Sparkles, Clock, Globe, Store, Loader2 } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { seedDemoData } from "@/lib/actions/seed";
import { Button } from "@/components/ui/button";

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

interface AnalyticsDashboardProps {
  restaurantName: string;
  metrics: {
    totalCategories: number;
    totalMenuItems: number;
    availableItems: number;
    outOfStockItems: number;
    featuredItems: number;
  };
  categoryData: { name: string; value: number }[];
  priceData: { name: string; count: number }[];
  recentLogs: AuditLog[];
}

const COLORS = ["#a855f7", "#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#6366f1"];

// Simulated Revenue Data (POS module 3 mock integration)
const revenueData = [
  { name: "Mon", revenue: 1200, orders: 48 },
  { name: "Tue", revenue: 1900, orders: 62 },
  { name: "Wed", revenue: 1700, orders: 55 },
  { name: "Thu", revenue: 2400, orders: 80 },
  { name: "Fri", revenue: 3200, orders: 110 },
  { name: "Sat", revenue: 4100, orders: 145 },
  { name: "Sun", revenue: 3800, orders: 130 },
];

const bestSellers = [
  { name: "Truffle Mushroom Pizza", sales: 142, revenue: 2698, isVeg: true },
  { name: "Double Cheese Smash Burger", sales: 118, revenue: 1770, isVeg: false },
  { name: "Cold Brew Affogato", sales: 95, revenue: 665, isVeg: true },
  { name: "Spicy Arrabbiata Pasta", sales: 84, revenue: 1176, isVeg: true },
];

export default function AnalyticsDashboard({
  restaurantName,
  metrics,
  categoryData,
  priceData,
  recentLogs,
}: AnalyticsDashboardProps) {
  const [isSeeding, setIsSeeding] = useState(false);
  const router = useRouter();

  const handleSeed = () => {
    setIsSeeding(true);
    toast.promise(
      seedDemoData().then((res) => {
        setIsSeeding(false);
        if (res?.error) {
          throw new Error(res.error);
        }
        router.refresh();
        return res?.message || "Demo data loaded!";
      }),
      {
        loading: "Initializing RestroMind Cafe with menu recipes, outlets, and logs...",
        success: (msg) => msg,
        error: (err) => err.message,
      }
    );
  };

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

  const cardData = [
    {
      title: "Menu Categories",
      value: metrics.totalCategories,
      desc: "Total food groupings",
      icon: <Tag className="h-4.5 w-4.5 text-purple-400" />,
      link: "/dashboard/categories",
      color: "from-purple-500/10 to-purple-600/5",
    },
    {
      title: "Total Menu Items",
      value: metrics.totalMenuItems,
      desc: "Dishes in active menu",
      icon: <Utensils className="h-4.5 w-4.5 text-blue-400" />,
      link: "/dashboard/menu",
      color: "from-blue-500/10 to-blue-600/5",
    },
    {
      title: "Available Items",
      value: metrics.availableItems,
      desc: "In stock items",
      icon: <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />,
      link: "/dashboard/menu",
      color: "from-emerald-500/10 to-emerald-600/5",
    },
    {
      title: "Out of Stock",
      value: metrics.outOfStockItems,
      desc: "Needs restocking",
      icon: <AlertTriangle className="h-4.5 w-4.5 text-red-400" />,
      link: "/dashboard/menu",
      color: "from-red-500/10 to-red-600/5",
    },
    {
      title: "Featured Items",
      value: metrics.featuredItems,
      desc: "Starred special dishes",
      icon: <Star className="h-4.5 w-4.5 text-amber-400 animate-pulse" />,
      link: "/dashboard/menu",
      color: "from-amber-500/10 to-amber-600/5",
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Top Banner with Glass Backdrop */}
      <motion.div
        variants={itemVariants}
        className="glass-card p-6 rounded-2xl border border-white/5 relative overflow-hidden group glow-card"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl group-hover:bg-purple-600/15 transition-colors pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-60 h-60 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20">
              <Sparkles className="h-3.5 w-3.5 text-purple-400" /> Executive Dashboard
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              Welcome to {restaurantName}
            </h1>
            <p className="text-sm text-zinc-400 max-w-xl">
              RestroMind RMS operational control panel. Monitor profile details, branches, categories, and menu analytics.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <Link href="/dashboard/menu">
              <span className="purple-blue-gradient hover:opacity-95 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-purple-500/10 transition-all flex items-center gap-1.5 cursor-pointer">
                <Plus className="h-4 w-4" /> Add Food Item
              </span>
            </Link>
          </div>
        </div>
      </motion.div>

      {metrics.totalCategories === 0 && (
        <motion.div
          variants={itemVariants}
          className="p-6 rounded-2xl border border-purple-500/20 bg-purple-500/5 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl shadow-purple-500/5"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex gap-3 text-left">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 text-purple-400">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Presentation Mode Ready</h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                Ready to demonstrate RestroMind AI? Populating your workspace with realistic recipes, branches, and logs will make the analytics cards and distribution charts look immediately professional.
              </p>
            </div>
          </div>
          <Button
            onClick={handleSeed}
            disabled={isSeeding}
            className="purple-blue-gradient text-white font-semibold text-xs rounded-xl shadow-lg px-5 py-2.5 shrink-0 self-start md:self-auto"
          >
            {isSeeding ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> Loading Demo...
              </>
            ) : (
              "Initialize Presentation Data"
            )}
          </Button>
        </motion.div>
      )}

      {/* Metric Cards Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cardData.map((card, idx) => (
          <Link href={card.link} key={idx} className="block h-full">
            <div className={`glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between h-full bg-gradient-to-br ${card.color} hover:scale-[1.02] active:scale-[0.98] transition-transform`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">{card.title}</span>
                {card.icon}
              </div>
              <div className="mt-4">
                <div className="text-2xl font-extrabold text-white tracking-tight">{card.value}</div>
                <div className="text-[9px] text-zinc-500 mt-1">{card.desc}</div>
              </div>
            </div>
          </Link>
        ))}
      </motion.div>

      {/* Main Grid Layout: Chart panels left, logs/quick actions right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Charts & Analysis (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue Overview (Simulated module 3 integration) */}
          <motion.div variants={itemVariants} className="glass-card p-6 rounded-2xl border border-white/5 h-[340px] flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <div className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-zinc-400">
                  <Zap className="h-3.5 w-3.5 text-purple-400" /> Revenue & Activity (Mock)
                </div>
                <h3 className="text-lg font-bold text-white mt-1">Operational Overview</h3>
              </div>
              <div className="text-right">
                <div className="text-xs text-zinc-500 font-medium">Weekly Total</div>
                <div className="text-lg font-black text-white">$18,900</div>
              </div>
            </div>

            <div className="flex-grow min-h-[200px] mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#71717a" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ background: "#09090b", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px" }}
                    itemStyle={{ color: "#a855f7" }}
                  />
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="revenue" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#areaGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Side-by-side analysis charts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Category Pie Chart */}
            <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/5 h-[300px] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Menu Allocation</h3>
                <p className="text-[10px] text-zinc-500">Breakdown of dishes in active categories.</p>
              </div>

              <div className="flex-grow flex items-center justify-center min-h-[170px]">
                {categoryData.length === 0 ? (
                  <div className="text-[11px] text-zinc-600 italic">No menu items found.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: "#09090b", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px" }}
                        itemStyle={{ fontSize: "11px" }}
                      />
                      <Legend verticalAlign="bottom" height={24} iconSize={8} wrapperStyle={{ fontSize: "9px", color: "#71717a" }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </motion.div>

            {/* Best Sellers */}
            <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/5 h-[300px] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Best Performing Items</h3>
                <p className="text-[10px] text-zinc-500">Popular dishes based on overall popularity.</p>
              </div>

              <div className="flex-grow flex flex-col justify-center space-y-3.5 mt-2">
                {bestSellers.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0 last:pb-0">
                    <div className="flex items-center gap-2 max-w-[70%]">
                      <span className="text-xs text-zinc-500 font-bold">#{idx + 1}</span>
                      <div className="truncate">
                        <div className="text-xs font-semibold text-zinc-200 truncate">{item.name}</div>
                        <div className="text-[9px] text-zinc-500 mt-0.5">{item.isVeg ? "🟢 Veg" : "🔴 Non-Veg"}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-white">${item.revenue}</div>
                      <div className="text-[9px] text-zinc-500">{item.sales} sold</div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Side: Quick Actions & Audit Logs (1/3 width) */}
        <div className="space-y-6">
          {/* Quick Actions Card */}
          <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white">Quick Tasks</h3>
              <p className="text-[10px] text-zinc-500">Rapid settings operations actions.</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link href="/dashboard/branches">
                <span className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 hover:border-purple-500/20 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <MapPin className="h-4.5 w-4.5 text-purple-400" />
                  <span className="text-[10px] font-bold text-center">Add Branch</span>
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
                  <span className="text-[10px] font-bold text-center">Brand Settings</span>
                </span>
              </Link>
            </div>
          </motion.div>

          {/* Recent Activity (Live Audit Logs) */}
          <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[300px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Recent Activities</h3>
                <p className="text-[10px] text-zinc-500">Live logs feed of configuration updates.</p>
              </div>

              <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
                {recentLogs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-zinc-600 italic">No activity recorded yet. Perform CRUD tasks to populate.</div>
                ) : (
                  recentLogs.map((log) => (
                    <div key={log.id} className="flex gap-3 text-left">
                      <div className="h-7 w-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-purple-400">
                        <Activity className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex-grow space-y-0.5 truncate">
                        <div className="text-xs font-semibold text-zinc-200 truncate">{log.details || log.action}</div>
                        <div className="flex items-center gap-1.5 text-[9px] text-zinc-500">
                          <User className="h-2.5 w-2.5" /> {log.user.fullName} &bull; {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
