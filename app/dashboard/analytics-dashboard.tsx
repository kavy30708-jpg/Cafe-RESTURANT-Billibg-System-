"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend } from "recharts";
import { Utensils, Tag, CheckCircle2, AlertTriangle, Star, Activity, Plus, MapPin, User, ArrowUpRight, Sparkles, Clock, Globe, Store, Loader2, Building2, Phone, Mail, DollarSign, Users, ShoppingCart, Box, Calendar, AlertCircle } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { seedDemoData } from "@/lib/validations/actions/seed";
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
    totalCustomers?: number;
    inventoryCount?: number;
    todaysOrders?: number;
    totalRevenue?: number;
    pendingOrders?: number;
    totalReservations?: number;
    lowStockAlert?: number;
  };
  categoryData: { name: string; value: number }[];
  priceData: { name: string; count: number }[];
  recentLogs: AuditLog[];
  topSellingFood?: { name: string; sales: number; revenue: number }[];
}

const COLORS = ["#a855f7", "#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#6366f1"];

const revenueData = [
  { name: "Mon", revenue: 1200, orders: 48 },
  { name: "Tue", revenue: 1900, orders: 62 },
  { name: "Wed", revenue: 1700, orders: 55 },
  { name: "Thu", revenue: 2400, orders: 80 },
  { name: "Fri", revenue: 3200, orders: 110 },
  { name: "Sat", revenue: 4100, orders: 145 },
  { name: "Sun", revenue: 3800, orders: 130 },
];

function ClockComponent() {
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      setDate(now.toLocaleDateString([], { weekday: "short", year: "numeric", month: "short", day: "numeric" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!time) return <div className="h-11 w-32 bg-zinc-800/45 animate-pulse rounded-xl" />;

  return (
    <div className="flex flex-col text-left md:text-right md:items-end bg-white/5 border border-white/5 backdrop-blur-md px-4 py-2 rounded-xl">
      <span className="text-zinc-100 text-sm font-black tracking-tight flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5 text-purple-400" /> {time}
      </span>
      <span className="text-zinc-500 text-[9px] uppercase font-bold tracking-wider mt-0.5">
        {date}
      </span>
    </div>
  );
}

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
  topSellingFood = [],
}: AnalyticsDashboardProps) {
  const [isSeeding, setIsSeeding] = useState(false);
  const [greeting, setGreeting] = useState("Welcome to");
  const router = useRouter();

  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreeting("Good Morning, welcome to");
    else if (hr < 17) setGreeting("Good Afternoon, welcome to");
    else setGreeting("Good Evening, welcome to");
  }, []);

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
        loading: "Initializing RestroMind Cafe with full Module 1 & 2 presentation data...",
        success: (msg) => msg,
        error: (err) => err.message,
      }
    );
  };

  const cardData = React.useMemo(() => [
    {
      title: "Total Revenue",
      value: `$${(metrics.totalRevenue || 0).toFixed(2)}`,
      desc: "Paid POS gross sales",
      icon: <DollarSign className="h-4.5 w-4.5 text-emerald-400" />,
      link: "/dashboard/orders",
      color: "from-emerald-500/10 to-emerald-600/5",
    },
    {
      title: "Total Customers",
      value: metrics.totalCustomers || 0,
      desc: "Registered diners",
      icon: <Users className="h-4.5 w-4.5 text-indigo-400" />,
      link: "/dashboard/customers",
      color: "from-indigo-500/10 to-indigo-600/5",
    },
    {
      title: "Today's Orders",
      value: metrics.todaysOrders || 0,
      desc: "Orders processed",
      icon: <ShoppingCart className="h-4.5 w-4.5 text-blue-400" />,
      link: "/dashboard/orders",
      color: "from-blue-500/10 to-blue-600/5",
    },
    {
      title: "Pending Orders",
      value: metrics.pendingOrders || 0,
      desc: "Awaiting kitchen prep",
      icon: <Clock className="h-4.5 w-4.5 text-amber-400" />,
      link: "/dashboard/orders",
      color: "from-amber-500/10 to-amber-600/5",
    },
    {
      title: "Inventory Stock",
      value: metrics.inventoryCount || 0,
      desc: "Tracked ingredients",
      icon: <Box className="h-4.5 w-4.5 text-purple-400" />,
      link: "/dashboard/inventory",
      color: "from-purple-500/10 to-purple-600/5",
    },
    {
      title: "Low Stock Alert",
      value: metrics.lowStockAlert || 0,
      desc: "Items needing reorder",
      icon: <AlertTriangle className="h-4.5 w-4.5 text-red-400" />,
      link: "/dashboard/inventory",
      color: "from-red-500/10 to-red-600/5",
    },
    {
      title: "Reservations",
      value: metrics.totalReservations || 0,
      desc: "Table bookings",
      icon: <Calendar className="h-4.5 w-4.5 text-cyan-400" />,
      link: "/dashboard/reservations",
      color: "from-cyan-500/10 to-cyan-600/5",
    },
    {
      title: "Active Outlets",
      value: `${metrics.activeBranches}/${metrics.totalBranches}`,
      desc: "Operating branches",
      icon: <Building2 className="h-4.5 w-4.5 text-pink-400" />,
      link: "/dashboard/branches",
      color: "from-pink-500/10 to-pink-600/5",
    },
  ], [metrics]);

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

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20">
              <Sparkles className="h-3.5 w-3.5 text-purple-400" /> Module 1 & 2 Executive Control Center
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
              {greeting} {restaurant.name}
            </h1>
            <p className="text-sm text-zinc-400 max-w-xl">
              Smart Restaurant Management System. Live monitoring of orders, revenue, inventory, diners, tables, and staff.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 self-start md:self-auto shrink-0">
            <ClockComponent />
            <Link href="/dashboard/orders">
              <span className="purple-blue-gradient hover:opacity-95 text-white font-semibold text-xs px-4 py-3 rounded-xl shadow-lg shadow-purple-500/10 transition-all flex items-center gap-1.5 cursor-pointer h-full">
                <Plus className="h-4 w-4" /> New Order / POS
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
          <div className="flex gap-3 text-left">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 text-purple-400">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Presentation Mode Ready</h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                Ready to demonstrate RestroMind AI? Populating your workspace with realistic recipes, suppliers, inventory stock, POS orders, and tables will make all analytics cards look immediately professional.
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

      {/* Metric Cards Grid (8 Cards) */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cardData.map((card, idx) => (
          <Link href={card.link} key={idx} className="block h-full">
            <div className={`glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between h-full bg-gradient-to-br ${card.color} hover:scale-[1.02] active:scale-[0.98] transition-transform`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">{card.title}</span>
                {card.icon}
              </div>
              <div className="mt-3">
                <div className="text-2xl font-black text-white tracking-tight">{card.value}</div>
                <div className="text-[9px] text-zinc-500 mt-0.5">{card.desc}</div>
              </div>
            </div>
          </Link>
        ))}
      </motion.div>

      {/* Main Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Charts (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div variants={itemVariants} className="glass-card p-6 rounded-2xl border border-white/5 h-[340px] flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Weekly POS Sales & Revenue</h3>
                <p className="text-xs text-zinc-400">Order processing frequency and income graph.</p>
              </div>
              <div className="text-right">
                <div className="text-xs text-zinc-500 font-medium">Gross Revenue</div>
                <div className="text-lg font-black text-emerald-400">${(metrics.totalRevenue || 0).toFixed(2)}</div>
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

          {/* Top Selling Food */}
          <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white">Top Selling Food Items</h3>
                <p className="text-[10px] text-zinc-500">Popular dishes based on order history.</p>
              </div>
              <Link href="/dashboard/menu" className="text-[10px] text-purple-400 font-bold uppercase hover:underline">
                View Full Menu
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {topSellingFood.length === 0 ? (
                <div className="col-span-full text-xs text-zinc-500 italic p-4 text-center">No sales logged yet.</div>
              ) : (
                topSellingFood.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-white/5 bg-zinc-900/60 flex items-center justify-between">
                    <div>
                      <div className="font-extrabold text-xs text-white">#{idx + 1} {item.name}</div>
                      <div className="text-[10px] text-zinc-400">{item.sales} Orders Sold</div>
                    </div>
                    <div className="font-extrabold text-emerald-400 text-xs">
                      ${item.revenue.toFixed(2)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>

        {/* Right Side: Operations & Logs (1/3 width) */}
        <div className="space-y-6">
          <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Store className="h-4.5 w-4.5 text-purple-400" /> Operational Shortcuts
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/dashboard/orders">
                <span className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <ShoppingCart className="h-4.5 w-4.5 text-emerald-400" />
                  <span className="text-[10px] font-bold text-center">POS Orders</span>
                </span>
              </Link>
              <Link href="/dashboard/inventory">
                <span className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <Box className="h-4.5 w-4.5 text-amber-400" />
                  <span className="text-[10px] font-bold text-center">Stock Control</span>
                </span>
              </Link>
              <Link href="/dashboard/tables">
                <span className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <Utensils className="h-4.5 w-4.5 text-cyan-400" />
                  <span className="text-[10px] font-bold text-center">Floor Tables</span>
                </span>
              </Link>
              <Link href="/dashboard/reports">
                <span className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-purple-600/10 text-zinc-300 hover:text-white transition-all cursor-pointer">
                  <DollarSign className="h-4.5 w-4.5 text-indigo-400" />
                  <span className="text-[10px] font-bold text-center">P&L Reports</span>
                </span>
              </Link>
            </div>
          </motion.div>

          {/* Audit Logs */}
          <motion.div variants={itemVariants} className="glass-card p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-white">Recent System Log</h3>
                <p className="text-[10px] text-zinc-500">Live operational event feed.</p>
              </div>

              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex gap-3 text-left items-start p-2 rounded-xl border border-transparent hover:border-white/5">
                    <div className="h-7 w-7 rounded-lg border border-purple-500/20 bg-purple-500/10 flex items-center justify-center shrink-0 text-purple-400">
                      <Activity className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex-grow space-y-0.5 truncate">
                      <div className="text-xs font-bold text-zinc-200 truncate">{log.details || log.action}</div>
                      <div className="text-[9px] text-zinc-500">
                        {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
