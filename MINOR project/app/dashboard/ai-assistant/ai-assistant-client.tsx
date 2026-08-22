"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  getAIAssistantDataAction,
  askAIAssistantChatAction,
} from "@/lib/validations/actions/ai-assistant";
import {
  Sparkles,
  TrendingUp,
  Utensils,
  Users,
  CreditCard,
  Receipt,
  Gift,
  Bot,
  Send,
  Volume2,
  VolumeX,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  BarChart3,
  Flame,
  Clock,
  ShieldCheck,
  MapPin,
  RefreshCw,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface AIAssistantClientProps {
  initialData: any;
  branches: Array<{ id: string; name: string }>;
}

export default function AIAssistantClient({ initialData, branches }: AIAssistantClientProps) {
  const [data, setData] = useState<any>(initialData);
  const [selectedBranchId, setSelectedBranchId] = useState<string>("ALL");
  const [isPending, startTransition] = useTransition();

  // Chat states
  const [messages, setMessages] = useState<
    Array<{ sender: "user" | "ai"; text: string; category?: string; time: string }>
  >([
    {
      sender: "ai",
      text: `Hello! I am RestroMind AI, your dedicated restaurant business assistant for ${initialData.restaurantName}. Ask me anything about your sales, menu, customers, tables, or daily performance!`,
      category: "REAL_DATA",
      time: new Date().toLocaleTimeString(),
    },
  ]);
  const [inputQuery, setInputQuery] = useState("");

  // Voice speech synthesis state
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Offer Generator State
  const [generatedOffer, setGeneratedOffer] = useState<{
    name: string;
    items: string;
    originalPrice: number;
    offerPrice: number;
    objective: string;
    duration: string;
  } | null>(null);

  const fetchUpdatedData = (branchId: string) => {
    startTransition(async () => {
      const res = await getAIAssistantDataAction(branchId);
      setData(res);
    });
  };

  useEffect(() => {
    fetchUpdatedData(selectedBranchId);
  }, [selectedBranchId]);

  const handleSendChat = (queryToSend?: string) => {
    const q = queryToSend || inputQuery;
    if (!q || !q.trim()) return;

    const userTime = new Date().toLocaleTimeString();
    setMessages((prev) => [...prev, { sender: "user", text: q, time: userTime }]);
    if (!queryToSend) setInputQuery("");

    startTransition(async () => {
      const res = await askAIAssistantChatAction(q, selectedBranchId);
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: res.answer,
          category: res.category,
          time: res.timestamp,
        },
      ]);
    });
  };

  const handleSpeak = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onend = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  const handleGenerateOffer = () => {
    const topItem = data.menu.bestSellingItems[0]?.name || "Special Thali";
    setGeneratedOffer({
      name: "3 PM - 5 PM Afternoon Feast Combo",
      items: `${topItem} + Cold Beverage`,
      originalPrice: 280,
      offerPrice: 199,
      objective: "Boost sales volume during slow afternoon dining hours (3:00 PM - 5:00 PM).",
      duration: "Recommended for 14 Days (Requires Staff Approval before publishing)",
    });
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl purple-blue-gradient flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">RestroMind AI Intelligence</h1>
              <p className="text-xs text-zinc-400">Your Restaurant&apos;s AI Business Assistant & Real-time Analytics</p>
            </div>
          </div>
        </div>

        {/* Branch Selector */}
        <div className="flex items-center gap-3 bg-zinc-900 border border-white/10 p-2 rounded-2xl">
          <label className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5 px-2">
            <MapPin className="h-4 w-4 text-purple-400" /> Filter Branch:
          </label>
          <select
            value={selectedBranchId}
            onChange={(e) => setSelectedBranchId(e.target.value)}
            className="bg-zinc-950 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
          >
            <option value="ALL">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => fetchUpdatedData(selectedBranchId)}
            className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-white/5"
            title="Refresh Analytics"
          >
            <RefreshCw className={`h-4 w-4 ${isPending ? "animate-spin text-purple-400" : ""}`} />
          </button>
        </div>
      </div>

      {/* QUICK AI ACTION BUTTONS */}
      <div className="flex flex-wrap items-center gap-2 bg-zinc-900/60 border border-white/10 p-3 rounded-2xl backdrop-blur-xl">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-widest px-2 flex items-center gap-1">
          <Zap className="h-3.5 w-3.5" /> Quick AI Actions:
        </span>
        {[
          { label: "📊 Sales Analysis", query: "What are today's sales and bills?" },
          { label: "🍕 Best Menu Items", query: "What are our best-selling menu items?" },
          { label: "👥 Customers Analysis", query: "Show customer order frequency and repeat rate." },
          { label: "🪑 Table Performance", query: "Which table generated the most revenue?" },
          { label: "💳 Payment Breakdown", query: "Show payment breakdown for UPI vs Cash vs Card." },
          { label: "📈 Forecast Sales", query: "Forecast tomorrow's sales." },
          { label: "🎯 Recommendations", query: "Give me smart recommendations to increase revenue." },
          { label: "🎁 Generate Offer", query: "Create an offer for slow hours." },
          { label: "📋 Daily Report", query: "Give me today's full executive report." },
        ].map((btn, idx) => (
          <button
            key={idx}
            onClick={() => handleSendChat(btn.query)}
            className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-purple-600/30 border border-white/10 hover:border-purple-500/50 text-xs text-zinc-300 hover:text-white transition-all"
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* LIVE AI ALERTS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-emerald-950/30 border border-emerald-500/30 p-4 rounded-2xl flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-bold text-emerald-400 uppercase">🟢 Sales Trend</span>
            <p className="text-xs text-zinc-300 mt-1">
              Today&apos;s sales stand at ₹{data.sales.todaySales.toLocaleString("en-IN")} across {data.sales.todayBillsCount} paid invoices.
            </p>
          </div>
        </div>

        <div className="bg-amber-950/30 border border-amber-500/30 p-4 rounded-2xl flex items-start gap-3">
          <Clock className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-bold text-amber-400 uppercase">🟡 Slow Hour Alert</span>
            <p className="text-xs text-zinc-300 mt-1">
              3:00 PM - 5:00 PM shows lower dining activity. Consider launching an afternoon combo offer.
            </p>
          </div>
        </div>

        <div className="bg-purple-950/30 border border-purple-500/30 p-4 rounded-2xl flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-bold text-purple-400 uppercase">🔵 Customer Loyalty</span>
            <p className="text-xs text-zinc-300 mt-1">
              Repeat customer rate is {data.customers.repeatRate}% with {data.customers.totalUniqueCustomers} unique dining customers logged.
            </p>
          </div>
        </div>
      </div>

      {/* NATURAL LANGUAGE CHAT & AI INTERACTION WINDOW */}
      <div className="bg-zinc-900/80 border border-purple-500/30 rounded-3xl p-6 backdrop-blur-xl shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg purple-blue-gradient flex items-center justify-center">
              <Bot className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Ask RestroMind AI Intelligence</h3>
              <p className="text-[10px] text-zinc-400">Natural language business queries powered by your real database data</p>
            </div>
          </div>
          <span className="text-[10px] px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold uppercase">
            Real Data Engine Active
          </span>
        </div>

        {/* Chat Messages */}
        <div className="space-y-4 max-h-80 overflow-y-auto no-scrollbar pr-2">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-xl p-4 rounded-2xl text-xs space-y-1.5 ${
                  m.sender === "user"
                    ? "bg-purple-600 text-white rounded-br-none"
                    : "bg-zinc-950 border border-white/10 text-zinc-200 rounded-bl-none shadow-md"
                }`}
              >
                {m.category && (
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded font-extrabold tracking-wider uppercase inline-block mb-1 ${
                      m.category === "REAL_DATA"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : m.category === "AI_ESTIMATE"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                    }`}
                  >
                    {m.category.replace("_", " ")}
                  </span>
                )}
                <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
                <div className="flex items-center justify-between gap-4 pt-1 border-t border-white/5 text-[9px] text-zinc-400">
                  <span>{m.time}</span>
                  {m.sender === "ai" && (
                    <button
                      onClick={() => handleSpeak(m.text)}
                      className="hover:text-white transition-colors flex items-center gap-1"
                    >
                      {isSpeaking ? <VolumeX className="h-3 w-3 text-purple-400" /> : <Volume2 className="h-3 w-3" />}
                      <span>Read</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input Field */}
        <div className="flex items-center gap-2 pt-2 border-t border-white/10">
          <input
            type="text"
            placeholder="Ask AI e.g. 'How much did I sell today?', 'Which table earned most?', 'Create an offer'"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
            className="flex-grow px-4 py-3 bg-zinc-950 border border-white/10 rounded-2xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
          />
          <Button
            onClick={() => handleSendChat()}
            disabled={isPending || !inputQuery.trim()}
            className="h-11 px-5 purple-blue-gradient text-white font-bold rounded-2xl shadow-lg shadow-purple-500/20"
          >
            <Send className="h-4 w-4 mr-1" /> Ask
          </Button>
        </div>
      </div>

      {/* DASHBOARD MODULES GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MODULE 1: SALES ANALYSIS */}
        <div className="bg-zinc-900/60 border border-white/10 p-5 rounded-3xl backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-emerald-400" /> Sales Analysis & Growth
            </h3>
            <span className="text-[10px] font-mono text-zinc-400">DB Aggregates</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-zinc-950 p-3 rounded-2xl border border-white/5">
              <span className="text-[10px] text-zinc-400 block">Today Sales</span>
              <span className="text-lg font-extrabold text-emerald-400">₹{data.sales.todaySales.toLocaleString("en-IN")}</span>
            </div>
            <div className="bg-zinc-950 p-3 rounded-2xl border border-white/5">
              <span className="text-[10px] text-zinc-400 block">Yesterday Sales</span>
              <span className="text-lg font-bold text-white">₹{data.sales.yesterdaySales.toLocaleString("en-IN")}</span>
            </div>
            <div className="bg-zinc-950 p-3 rounded-2xl border border-white/5">
              <span className="text-[10px] text-zinc-400 block">This Week</span>
              <span className="text-lg font-bold text-white">₹{data.sales.weekSales.toLocaleString("en-IN")}</span>
            </div>
            <div className="bg-zinc-950 p-3 rounded-2xl border border-white/5">
              <span className="text-[10px] text-zinc-400 block">This Month</span>
              <span className="text-lg font-bold text-white">₹{data.sales.monthSales.toLocaleString("en-IN")}</span>
            </div>
            <div className="bg-zinc-950 p-3 rounded-2xl border border-white/5">
              <span className="text-[10px] text-zinc-400 block">Total Bills</span>
              <span className="text-lg font-bold text-purple-400">{data.sales.todayBillsCount} Bills</span>
            </div>
            <div className="bg-zinc-950 p-3 rounded-2xl border border-white/5">
              <span className="text-[10px] text-zinc-400 block">Avg Bill Value</span>
              <span className="text-lg font-bold text-white">₹{data.sales.avgBillValue}</span>
            </div>
          </div>
        </div>

        {/* MODULE 2: MENU INTELLIGENCE */}
        <div className="bg-zinc-900/60 border border-white/10 p-5 rounded-3xl backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Utensils className="h-4 w-4 text-purple-400" /> Menu Intelligence
            </h3>
            <span className="text-[10px] font-mono text-zinc-400">Order Leaderboard</span>
          </div>

          <div className="space-y-2">
            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">🔥 Best-Selling Items</h4>
            {data.menu.bestSellingItems.length === 0 ? (
              <p className="text-xs text-zinc-500 italic">No orders logged yet.</p>
            ) : (
              <div className="space-y-1.5">
                {data.menu.bestSellingItems.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center bg-zinc-950 p-2.5 rounded-xl text-xs border border-white/5">
                    <span className="font-bold text-white">{item.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-purple-300 font-bold">{item.quantity} orders</span>
                      <span className="text-emerald-400 font-extrabold">₹{item.revenue.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* MODULE 3: TABLE INTELLIGENCE */}
        <div className="bg-zinc-900/60 border border-white/10 p-5 rounded-3xl backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-blue-400" /> Table Performance & Turnover
            </h3>
            <span className="text-[10px] font-mono text-zinc-400">Total Tables: {data.tables.totalTablesCount}</span>
          </div>

          <div className="space-y-2">
            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">🏆 Top Performing Dining Tables</h4>
            {data.tables.topTables.length === 0 ? (
              <p className="text-xs text-zinc-500 italic">No table orders recorded yet.</p>
            ) : (
              <div className="space-y-1.5">
                {data.tables.topTables.map((t: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center bg-zinc-950 p-2.5 rounded-xl text-xs border border-white/5">
                    <span className="font-bold text-white">Table {t.tableNumber}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-zinc-400">{t.count} orders</span>
                      <span className="text-emerald-400 font-extrabold">₹{t.revenue.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* MODULE 4: PAYMENT ANALYSIS */}
        <div className="bg-zinc-900/60 border border-white/10 p-5 rounded-3xl backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-emerald-400" /> Payment Analysis
            </h3>
            <span className="text-[10px] font-mono text-zinc-400">Real-time Ratio</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between font-bold">
              <span>UPI Payments</span>
              <span className="text-blue-400">₹{data.payments.upiSales.toFixed(2)} ({data.payments.upiPercent}%)</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Cash Payments</span>
              <span className="text-emerald-400">₹{data.payments.cashSales.toFixed(2)} ({data.payments.cashPercent}%)</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Card Payments</span>
              <span className="text-indigo-400">₹{data.payments.cardSales.toFixed(2)} ({data.payments.cardPercent}%)</span>
            </div>
          </div>
        </div>

        {/* MODULE 5 & 6: INVENTORY & PROFIT STATEMENTS (HONEST ACCURACY) */}
        <div className="bg-zinc-900/60 border border-white/10 p-5 rounded-3xl backdrop-blur-xl space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-purple-400" /> Inventory & Profit Data Integrity Status
            </h3>
            <span className="text-[10px] font-mono text-zinc-400">Data Integrity Guard</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-zinc-950 p-4 rounded-2xl border border-white/5 space-y-1">
              <span className="font-bold text-zinc-300">📦 Inventory / Stock Intelligence</span>
              <p className="text-zinc-500 italic">{data.inventory.message}</p>
            </div>

            <div className="bg-zinc-950 p-4 rounded-2xl border border-white/5 space-y-1">
              <span className="font-bold text-zinc-300">💰 Restaurant Profit Analysis</span>
              <p className="text-zinc-500 italic">{data.profit.message}</p>
            </div>
          </div>
        </div>

        {/* MODULE 7: AI FORECASTING */}
        <div className="bg-zinc-900/60 border border-amber-500/30 p-5 rounded-3xl backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-amber-400" /> AI Sales Forecasting
            </h3>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 uppercase">
              AI ESTIMATE
            </span>
          </div>

          <div className="space-y-3">
            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-white/5 flex justify-between items-center text-xs">
              <span className="text-zinc-300 font-medium">Tomorrow Sales Estimate</span>
              <span className="font-extrabold text-amber-400 text-base">₹{data.forecast.tomorrowEstimate.toLocaleString("en-IN")}</span>
            </div>
            <div className="bg-zinc-950 p-3.5 rounded-2xl border border-white/5 flex justify-between items-center text-xs">
              <span className="text-zinc-300 font-medium">Next 7 Days Sales Estimate</span>
              <span className="font-extrabold text-amber-400 text-base">₹{data.forecast.next7DaysEstimate.toLocaleString("en-IN")}</span>
            </div>
            <p className="text-[10px] text-zinc-500 italic">
              Note: Forecasts are mathematical AI estimates based on recent weekly order velocity.
            </p>
          </div>
        </div>

        {/* MODULE 8: AI OFFER GENERATOR */}
        <div className="bg-zinc-900/60 border border-purple-500/30 p-5 rounded-3xl backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Gift className="h-4 w-4 text-purple-400" /> Smart Offer Generator
            </h3>
            <Button
              onClick={handleGenerateOffer}
              className="h-8 px-3 text-xs purple-blue-gradient text-white font-bold rounded-xl shadow-md"
            >
              [GENERATE OFFER]
            </Button>
          </div>

          {generatedOffer ? (
            <div className="bg-zinc-950 p-4 rounded-2xl border border-purple-500/30 space-y-2 text-xs">
              <div className="flex justify-between items-center font-bold text-purple-300">
                <span>{generatedOffer.name}</span>
                <span className="text-emerald-400 text-sm">₹{generatedOffer.offerPrice} (Was ₹{generatedOffer.originalPrice})</span>
              </div>
              <p className="text-zinc-300">Items: <span className="text-white font-medium">{generatedOffer.items}</span></p>
              <p className="text-zinc-400 text-[11px]">{generatedOffer.objective}</p>
              <div className="pt-2 border-t border-white/5 text-[10px] text-amber-400 font-bold">
                ⚠️ {generatedOffer.duration}
              </div>
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-zinc-500 italic border border-dashed border-white/10 rounded-2xl">
              Click [GENERATE OFFER] to generate a custom promotional campaign based on low-traffic hours.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
