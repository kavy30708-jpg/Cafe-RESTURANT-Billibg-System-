"use client";

import React, { useState, useEffect, useTransition, useCallback, useRef } from "react";
import {
  getBranchTablesWithLiveStatusAction,
  getTodaySalesSummaryAction,
  confirmTablePaymentAction,
  updateTableOrderStatusAction,
  getPastInvoicesAction,
} from "@/lib/validations/actions/billing";
import {
  speakNewOrderAnnouncement,
  speakPaymentCompletedAnnouncement,
  playOrderChimeSound,
} from "@/lib/audio";
import {
  CreditCard,
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  CheckCircle2,
  AlertCircle,
  Receipt,
  MapPin,
  Clock,
  X,
  Sparkles,
  Utensils,
  Volume2,
  VolumeX,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface Branch {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
}

interface MenuItem {
  id: string;
  name: string;
  price: number;
  isVeg: boolean;
  categoryId: string;
  category: Category;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface ActiveTableOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone?: string | null;
  status: string;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
}

interface TableStatusCard {
  tableId: string;
  tableNumber: string;
  liveStatus: "FREE" | "NEW_ORDER" | "BILL_PENDING";
  activeOrder: ActiveTableOrder | null;
}

interface Props {
  restaurantName: string;
  branches: Branch[];
  categories: Category[];
  menuItems: MenuItem[];
}

export default function BillingClient({
  restaurantName,
  branches,
  categories,
  menuItems,
}: Props) {
  const [selectedBranchId, setSelectedBranchId] = useState<string>(branches[0]?.id || "");
  const [tables, setTables] = useState<TableStatusCard[]>([]);
  const [activeTab, setActiveTab] = useState<"grid" | "history">("grid");

  // Selected Table Drawer / Modal for POS Order & Billing
  const [selectedTable, setSelectedTable] = useState<TableStatusCard | null>(null);

  // Billing calculation states for active table order
  const [taxPercent, setTaxPercent] = useState<number>(5);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("CASH");

  // Payment Confirmation & Invoice Modal
  const [invoiceModal, setInvoiceModal] = useState<{
    invoiceNumber: string;
    tableNumber: string;
    restaurantName: string;
    branchName: string;
    gstNumber: string;
    customerName: string;
    items: OrderItem[];
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    paymentMethod: string;
    paidAt: string;
  } | null>(null);

  // Past Invoices state
  const [pastInvoices, setPastInvoices] = useState<any[]>([]);

  // Sales & Payment Summary state
  const [salesSummary, setSalesSummary] = useState({
    todaySales: 0,
    todayBillsCount: 0,
    upiSales: 0,
    cashSales: 0,
    cardSales: 0,
    upiPercent: 0,
    cashPercent: 0,
    cardPercent: 0,
  });

  // Sound & Voice alerts for new table orders & payment completions
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [voiceVolume, setVoiceVolume] = useState<number>(1.0);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const knownNewOrdersRef = useRef<Set<string>>(new Set());
  const knownPaidInvoicesRef = useRef<Set<string>>(new Set());

  // Restore volume & sound settings on client mount
  useEffect(() => {
    try {
      const savedVol = localStorage.getItem("restomind_voice_volume");
      if (savedVol !== null) setVoiceVolume(parseFloat(savedVol));
      const savedSound = localStorage.getItem("restomind_voice_enabled");
      if (savedSound !== null) setSoundEnabled(savedSound === "true");
    } catch (e) {}
  }, []);

  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const voiceVolumeRef = useRef<number>(voiceVolume);
  const selectedTableRef = useRef<TableStatusCard | null>(selectedTable);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    voiceVolumeRef.current = voiceVolume;
  }, [voiceVolume]);

  useEffect(() => {
    selectedTableRef.current = selectedTable;
  }, [selectedTable]);

  const handleUnlockAudio = () => {
    setAudioUnlocked(true);
    setSoundEnabled(true);
    playOrderChimeSound(voiceVolume);
  };

  const fetchSalesSummary = useCallback(async () => {
    if (!selectedBranchId) return;
    try {
      const summary = await getTodaySalesSummaryAction(selectedBranchId);
      if (summary) setSalesSummary(summary);
    } catch (e) {}
  }, [selectedBranchId]);

  const isPollingRef = useRef<boolean>(false);

  // Optimized Table Status Polling Loop (5-second interval, tab-visibility aware)
  const fetchLiveTables = useCallback(async () => {
    if (!selectedBranchId) return;
    if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
    if (isPollingRef.current) return;

    try {
      isPollingRef.current = true;
      const liveTables = await getBranchTablesWithLiveStatusAction(selectedBranchId);
      setTables(liveTables as any);

      // Check for new orders to trigger sound/voice alert ONCE per order
      liveTables.forEach((t) => {
        if (t.liveStatus === "NEW_ORDER" && t.activeOrder) {
          if (!knownNewOrdersRef.current.has(t.activeOrder.id)) {
            knownNewOrdersRef.current.add(t.activeOrder.id);
            if (soundEnabledRef.current) {
              speakNewOrderAnnouncement(t.tableNumber, voiceVolumeRef.current);
            }
          }
        }
      });

      // Keep selected table modal synced with latest data efficiently
      if (selectedTableRef.current) {
        const updated = liveTables.find((t) => t.tableId === selectedTableRef.current?.tableId);
        if (
          updated &&
          (updated.activeOrder?.id !== selectedTableRef.current.activeOrder?.id ||
            updated.activeOrder?.items.length !== selectedTableRef.current.activeOrder?.items.length ||
            updated.liveStatus !== selectedTableRef.current.liveStatus)
        ) {
          setSelectedTable(updated as any);
        }
      }
    } catch (err) {
      console.error("Live table polling error:", err);
    } finally {
      isPollingRef.current = false;
    }
  }, [selectedBranchId]);

  useEffect(() => {
    fetchLiveTables();
    fetchSalesSummary();
    const interval = setInterval(fetchLiveTables, 5000);
    return () => clearInterval(interval);
  }, [fetchLiveTables, fetchSalesSummary]);

  // Load Past Invoices
  const loadPastInvoices = async () => {
    const invs = await getPastInvoicesAction(selectedBranchId);
    setPastInvoices(invs);
  };

  // Payment Confirmation Action
  const handleConfirmPayment = (order: ActiveTableOrder, tableNum: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const subtotal = order.items.reduce((s, it) => s + it.price * it.quantity, 0);
    const discountAmount = (subtotal * discountPercent) / 100;
    const taxable = Math.max(0, subtotal - discountAmount);
    const taxAmount = (taxable * taxPercent) / 100;
    const totalAmount = taxable + taxAmount;

    startTransition(async () => {
      const res = await confirmTablePaymentAction({
        orderId: order.id,
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        paymentMethod,
      });

      if (res.error) {
        setErrorMsg(res.error);
      } else if (res.success) {
        setSuccessMsg(`Payment completed for Table ${tableNum}! Table is now FREE.`);
        setSelectedTable(null);
        fetchSalesSummary();

        // Show Invoice Receipt Modal
        setInvoiceModal({
          invoiceNumber: res.invoiceNumber!,
          tableNumber: res.tableNumber!,
          restaurantName: res.restaurantName!,
          branchName: res.branchName!,
          gstNumber: res.gstNumber!,
          customerName: res.customerName!,
          items: res.items as any,
          subtotal,
          taxAmount,
          discountAmount,
          totalAmount: res.totalAmount!,
          paymentMethod: res.paymentMethod!,
          paidAt: res.paidAt!,
        });

        if (soundEnabledRef.current && res.invoiceNumber && !knownPaidInvoicesRef.current.has(res.invoiceNumber)) {
          knownPaidInvoicesRef.current.add(res.invoiceNumber);
          speakPaymentCompletedAnnouncement(res.customerName || "Customer", tableNum, voiceVolumeRef.current);
        }

        // Re-fetch live tables to immediately update table status to 🟢 FREE
        fetchLiveTables();
        loadPastInvoices();
      }
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl emerald-gold-gradient flex items-center justify-center shadow-lg shadow-emerald-900/30">
              <CreditCard className="h-5 w-5 text-white" />
            </div>
            Table-Based Restaurant Billing System
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Live table status matrix, QR order detection, billing checkout, and receipt slips for {restaurantName}.
          </p>
        </div>

        {/* Tab, Sound & Volume Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Volume Control Bar */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-zinc-300">
            <button
              onClick={() => {
                const nextVal = !soundEnabled;
                setSoundEnabled(nextVal);
                localStorage.setItem("restomind_voice_enabled", String(nextVal));
              }}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
              title="Toggle Voice Alerts"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4 text-zinc-500" />}
              <span className="font-bold">{soundEnabled ? "Voice ON" : "Muted"}</span>
            </button>
            {soundEnabled && (
              <div className="flex items-center gap-1.5 pl-2 border-l border-white/10">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={voiceVolume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVoiceVolume(v);
                    localStorage.setItem("restomind_voice_volume", String(v));
                  }}
                  className="w-16 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  title={`Voice Volume: ${Math.round(voiceVolume * 100)}%`}
                />
                <span className="text-[10px] font-mono text-zinc-400 w-7 text-right">
                  {Math.round(voiceVolume * 100)}%
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 bg-zinc-900 border border-white/10 p-1.5 rounded-2xl">
            <button
              onClick={() => setActiveTab("grid")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "grid"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Utensils className="h-3.5 w-3.5 inline mr-1.5 text-gold-400" /> Table Matrix
            </button>
            <button
              onClick={() => {
                setActiveTab("history");
                loadPastInvoices();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === "history"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-950"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Receipt className="h-3.5 w-3.5 inline mr-1.5 text-gold-400" /> Invoices History
            </button>
          </div>
        </div>
      </div>

      {/* Alert Messages */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-zinc-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-zinc-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* TAB 1: VISUAL TABLE MATRIX GRID & SALES SUMMARY */}
      {activeTab === "grid" && (
        <div className="space-y-6">
          {/* BILLING SALES SUMMARY CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
            {/* Card 1: TODAY SALES */}
            <div className="bg-gradient-to-br from-emerald-950/60 via-zinc-900 to-zinc-900 border border-emerald-500/40 p-4 rounded-2xl backdrop-blur-xl shadow-lg space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest">TODAY SALES</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="text-2xl font-extrabold text-white">
                ₹{salesSummary.todaySales.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-[10px] text-zinc-400">Live completed sales</p>
            </div>

            {/* Card 2: TODAY BILLS */}
            <div className="bg-gradient-to-br from-gold-950/40 via-zinc-900 to-zinc-900 border border-gold-500/30 p-4 rounded-2xl backdrop-blur-xl shadow-lg space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-gold-400 uppercase tracking-widest">TODAY BILLS</span>
                <Receipt className="h-4 w-4 text-gold-400" />
              </div>
              <div className="text-2xl font-extrabold text-white">
                {salesSummary.todayBillsCount} <span className="text-sm font-semibold text-zinc-400">Bills</span>
              </div>
              <p className="text-[10px] text-zinc-400">Paid invoices today</p>
            </div>

            {/* Card 3: UPI */}
            <div className="bg-zinc-900/60 border border-blue-500/30 p-4 rounded-2xl backdrop-blur-xl shadow-lg space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-blue-400 uppercase tracking-widest">UPI</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300">
                  {salesSummary.upiPercent}%
                </span>
              </div>
              <div className="text-xl font-extrabold text-white">
                ₹{salesSummary.upiSales.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-[10px] text-zinc-500">UPI payment mode</p>
            </div>

            {/* Card 4: CASH */}
            <div className="bg-zinc-900/60 border border-emerald-500/30 p-4 rounded-2xl backdrop-blur-xl shadow-lg space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest">CASH</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                  {salesSummary.cashPercent}%
                </span>
              </div>
              <div className="text-xl font-extrabold text-white">
                ₹{salesSummary.cashSales.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-[10px] text-zinc-500">Cash payment mode</p>
            </div>

            {/* Card 5: CARD */}
            <div className="bg-zinc-900/60 border border-indigo-500/30 p-4 rounded-2xl backdrop-blur-xl shadow-lg space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest">CARD</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                  {salesSummary.cardPercent}%
                </span>
              </div>
              <div className="text-xl font-extrabold text-white">
                ₹{salesSummary.cardSales.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-[10px] text-zinc-500">Credit/Debit Card</p>
            </div>
          </div>

          {/* PAYMENT BREAKDOWN PROGRESS BAR */}
          <div className="bg-zinc-900/60 border border-white/10 p-4 rounded-2xl backdrop-blur-xl space-y-2 text-xs">
            <div className="flex justify-between items-center font-semibold text-zinc-300">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-purple-400" /> Today&apos;s Payment Breakdown
              </span>
              <span className="font-extrabold text-emerald-400">
                Total: ₹{salesSummary.todaySales.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </span>
            </div>

            {/* Segmented Progress Bar */}
            <div className="h-2.5 w-full bg-zinc-950 rounded-full overflow-hidden flex border border-white/5">
              <div
                style={{ width: `${salesSummary.upiPercent}%` }}
                className="bg-blue-500 transition-all duration-500"
                title={`UPI: ${salesSummary.upiPercent}%`}
              />
              <div
                style={{ width: `${salesSummary.cashPercent}%` }}
                className="bg-emerald-500 transition-all duration-500"
                title={`Cash: ${salesSummary.cashPercent}%`}
              />
              <div
                style={{ width: `${salesSummary.cardPercent}%` }}
                className="bg-indigo-500 transition-all duration-500"
                title={`Card: ${salesSummary.cardPercent}%`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400 pt-1 font-mono">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500" /> UPI:{" "}
                  <span className="font-bold text-white">
                    ₹{salesSummary.upiSales.toFixed(2)} ({salesSummary.upiPercent}%)
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Cash:{" "}
                  <span className="font-bold text-white">
                    ₹{salesSummary.cashSales.toFixed(2)} ({salesSummary.cashPercent}%)
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-500" /> Card:{" "}
                  <span className="font-bold text-white">
                    ₹{salesSummary.cardSales.toFixed(2)} ({salesSummary.cardPercent}%)
                  </span>
                </span>
              </div>
              <span className="text-[10px] text-zinc-500 italic font-sans">Updated automatically on payment</span>
            </div>
          </div>

          {/* Branch Filter & Status Legend */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900/60 border border-white/10 p-4 rounded-2xl backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-zinc-400 shrink-0 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-purple-400" /> Select Branch:
              </label>
              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="px-4 py-2 bg-zinc-950 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-500"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Live Status Legend */}
            <div className="flex items-center gap-4 text-xs font-semibold text-zinc-300">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" /> 🟢 FREE
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-amber-500 animate-pulse shadow-sm shadow-amber-500/50" /> 🟠 NEW ORDER
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-500 shadow-sm shadow-red-500/50" /> 🔴 BILL PENDING
              </span>
            </div>
          </div>

          {/* ALL DINING TABLES GRID (T-01, T-02, ..., T-10) */}
          {tables.length === 0 ? (
            <div className="p-12 text-center bg-zinc-900/40 border border-white/5 rounded-3xl text-zinc-500 text-sm">
              No dining tables found for this branch. Create dining tables under Customer QR Codes!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {tables.map((table) => {
                const isFree = table.liveStatus === "FREE";
                const isNewOrder = table.liveStatus === "NEW_ORDER";
                const isBillPending = table.liveStatus === "BILL_PENDING";

                return (
                  <motion.div
                    key={table.tableId}
                    whileHover={{ scale: 1.02 }}
                    className={`rounded-2xl p-5 border flex flex-col justify-between gap-4 backdrop-blur-xl transition-all ${
                      isFree
                        ? "bg-zinc-900/50 border-emerald-500/30 hover:border-emerald-500/60"
                        : isNewOrder
                        ? "bg-gradient-to-br from-amber-950/40 via-zinc-900 to-purple-950/40 border-amber-500/60 shadow-lg shadow-amber-500/10"
                        : "bg-gradient-to-br from-red-950/40 via-zinc-900 to-zinc-900 border-red-500/60 shadow-lg shadow-red-500/10"
                    }`}
                  >
                    {/* Header: Table Identifier & Badge */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-white shadow-md ${
                            isFree
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : isNewOrder
                              ? "bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-pulse"
                              : "bg-red-500/20 text-red-400 border border-red-500/30"
                          }`}
                        >
                          🍽️
                        </div>
                        <div>
                          <h3 className="font-extrabold text-white text-base leading-none">
                            Table {table.tableNumber}
                          </h3>
                          <span className="text-[10px] text-zinc-500 font-semibold">Dining Table</span>
                        </div>
                      </div>

                      {/* Status Tag */}
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border uppercase ${
                          isFree
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : isNewOrder
                            ? "bg-amber-500/20 text-amber-300 border-amber-500/40 animate-bounce"
                            : "bg-red-500/10 text-red-400 border-red-500/30"
                        }`}
                      >
                        {isFree ? "🟢 FREE" : isNewOrder ? "🟠 NEW ORDER" : "🔴 BILL PENDING"}
                      </span>
                    </div>

                    {/* Active Order Summary (If Occupied) */}
                    {table.activeOrder ? (
                      <div className="bg-zinc-950/80 border border-white/10 p-3 rounded-xl space-y-1.5 text-xs">
                        <div className="flex justify-between items-center text-purple-300 font-bold">
                          <span>#{table.activeOrder.orderNumber}</span>
                          <span className="text-white">₹{table.activeOrder.totalAmount.toFixed(2)}</span>
                        </div>
                        <p className="text-zinc-400 text-[11px] truncate">
                          Customer: <span className="text-white font-medium">{table.activeOrder.customerName}</span>
                        </p>
                        {table.activeOrder.customerPhone && (
                          <p className="text-zinc-400 text-[11px] truncate">
                            Mobile: <span className="text-white font-mono font-medium">{table.activeOrder.customerPhone}</span>
                          </p>
                        )}
                        <p className="text-zinc-400 text-[11px]">
                          Items: <span className="text-white font-medium">{table.activeOrder.items.length} items</span>
                        </p>
                      </div>
                    ) : (
                      <div className="py-4 text-center text-xs text-zinc-500 italic border border-dashed border-white/5 rounded-xl">
                        No active order
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="pt-1">
                      {isFree ? (
                        <Button
                          onClick={() => setSelectedTable(table)}
                          variant="outline"
                          className="w-full border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-300 rounded-xl text-xs font-bold"
                        >
                          <Plus className="h-3.5 w-3.5 mr-1" /> Open Table
                        </Button>
                      ) : (
                        <Button
                          onClick={() => setSelectedTable(table)}
                          className={`w-full text-white rounded-xl text-xs font-bold shadow-md ${
                            isNewOrder
                              ? "purple-blue-gradient hover:opacity-90"
                              : "bg-red-600 hover:bg-red-500"
                          }`}
                        >
                          <Receipt className="h-3.5 w-3.5 mr-1.5" /> OPEN BILL
                        </Button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PAST INVOICES HISTORY */}
      {activeTab === "history" && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="h-5 w-5 text-purple-400" /> Completed Payment Invoices ({pastInvoices.length})
          </h2>

          {pastInvoices.length === 0 ? (
            <div className="p-12 text-center bg-zinc-900/40 border border-white/5 rounded-3xl text-zinc-500 text-sm">
              No completed payment invoices found yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pastInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="bg-zinc-900/60 border border-white/10 rounded-2xl p-5 backdrop-blur-xl space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <div>
                      <span className="text-xs font-bold text-purple-400">Invoice #{inv.orderNumber}</span>
                      <p className="text-[10px] text-zinc-500">{new Date(inv.createdAt).toLocaleString()}</p>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold uppercase">
                      PAID ({inv.paymentMethod})
                    </span>
                  </div>

                  <div className="text-xs space-y-1 text-zinc-300 font-mono">
                    <p><span className="text-zinc-500">Customer:</span> {inv.customerName}</p>
                    <p><span className="text-zinc-500">Table:</span> Table {inv.tableNumber || "N/A"}</p>
                    <p><span className="text-zinc-500">Items:</span> {inv.items.length} items</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-3">
                    <span className="text-base font-extrabold text-white">₹{inv.totalAmount.toFixed(2)}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setInvoiceModal({
                          invoiceNumber: inv.orderNumber,
                          tableNumber: inv.tableNumber || "N/A",
                          restaurantName,
                          branchName: inv.branchName || "Main Branch",
                          gstNumber: "GSTIN29ABCDE1234F1Z5",
                          customerName: inv.customerName,
                          items: inv.items,
                          subtotal: inv.totalAmount,
                          taxAmount: 0,
                          discountAmount: 0,
                          totalAmount: inv.totalAmount,
                          paymentMethod: inv.paymentMethod,
                          paidAt: inv.createdAt,
                        })
                      }
                      className="border-white/10 text-zinc-300 hover:text-white text-xs rounded-xl"
                    >
                      <Printer className="h-3.5 w-3.5 mr-1" /> Print Slip
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TABLE BILLING MODAL / DRAWER */}
      <AnimatePresence>
        {selectedTable && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex justify-end"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-lg bg-zinc-950 border-l border-white/10 h-full p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">
                      Dining Table Billing
                    </span>
                    <h2 className="text-2xl font-extrabold text-white mt-0.5">
                      Table {selectedTable.tableNumber}
                    </h2>
                  </div>
                  <button onClick={() => setSelectedTable(null)} className="p-2 text-zinc-400 hover:text-white">
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* Active Order Details */}
                {selectedTable.activeOrder ? (
                  <div className="space-y-6">
                    <div className="bg-zinc-900 border border-white/10 p-4 rounded-2xl space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-purple-300">Order #{selectedTable.activeOrder.orderNumber}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30 uppercase">
                          {selectedTable.activeOrder.status}
                        </span>
                      </div>
                        <p className="text-zinc-400">Customer: <span className="text-white font-medium">{selectedTable.activeOrder.customerName}</span></p>
                        {selectedTable.activeOrder.customerPhone && (
                          <p className="text-zinc-400">Mobile: <span className="text-white font-mono font-medium">{selectedTable.activeOrder.customerPhone}</span></p>
                        )}
                        <p className="text-zinc-400">Placed: <span className="text-white font-medium">{new Date(selectedTable.activeOrder.createdAt).toLocaleTimeString()}</span></p>
                      </div>

                    {/* Itemized Order List */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Itemized Order Details</h4>
                      <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
                        {selectedTable.activeOrder.items.map((it) => (
                          <div key={it.id} className="flex justify-between items-center bg-zinc-900/60 p-3 rounded-xl border border-white/5 text-xs">
                            <div>
                              <span className="font-bold text-white">{it.name}</span>
                              <span className="text-zinc-500 block text-[11px]">₹{it.price.toFixed(2)} each</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded font-bold">{it.quantity}x</span>
                              <span className="font-bold text-white">₹{(it.price * it.quantity).toFixed(2)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Financial Calculations Form */}
                    <div className="space-y-3 border-t border-white/10 pt-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-medium text-zinc-400 mb-1">GST / Tax (%)</label>
                          <select
                            value={taxPercent}
                            onChange={(e) => setTaxPercent(Number(e.target.value))}
                            className="w-full px-3 py-2 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                          >
                            <option value={0}>0% (No Tax)</option>
                            <option value={5}>5% (GST)</option>
                            <option value={12}>12% (GST)</option>
                            <option value={18}>18% (GST)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-zinc-400 mb-1">Discount (%)</label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={discountPercent}
                            onChange={(e) => setDiscountPercent(Number(e.target.value))}
                            className="w-full px-3 py-2 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                          />
                        </div>
                      </div>

                      {/* Payment Method Selector */}
                      <div>
                        <label className="block text-[11px] font-medium text-zinc-400 mb-1">Payment Method</label>
                        <div className="grid grid-cols-3 gap-2">
                          {["CASH", "CARD", "UPI"].map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setPaymentMethod(mode)}
                              className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                                paymentMethod === mode
                                  ? "bg-purple-600 text-white border-purple-500 shadow-md"
                                  : "bg-zinc-900 border-white/10 text-zinc-400 hover:text-white"
                              }`}
                            >
                              {mode}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-zinc-500 text-sm">
                    This table has no active orders. Customers can scan the table QR code to start ordering.
                  </div>
                )}
              </div>

              {/* Checkout / Pay Bill Footer */}
              {selectedTable.activeOrder && (
                <div className="border-t border-white/10 pt-4 space-y-4">
                  <div className="space-y-1.5 text-xs text-zinc-400 font-mono">
                    <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-white/10">
                      <span>GRAND TOTAL</span>
                      <span className="text-emerald-400">
                        ₹
                        {(
                          (selectedTable.activeOrder.items.reduce((s, i) => s + i.price * i.quantity, 0) * (100 - discountPercent) / 100) *
                          (1 + taxPercent / 100)
                        ).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={() => handleConfirmPayment(selectedTable.activeOrder!, selectedTable.tableNumber)}
                    disabled={isPending}
                    className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-2xl shadow-lg shadow-emerald-500/20"
                  >
                    {isPending ? "Confirming Payment..." : `CONFIRM PAYMENT & FREE TABLE ${selectedTable.tableNumber}`}
                  </Button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PAYMENT SUCCESS & PRINTABLE RECEIPT MODAL */}
      <AnimatePresence>
        {invoiceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white text-zinc-900 rounded-3xl p-6 md:p-8 max-w-md w-full space-y-6 shadow-2xl relative"
            >
              {/* Payment Success Banner */}
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center text-emerald-700 font-bold text-xs flex items-center justify-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> PAYMENT SUCCESSFUL • TABLE {invoiceModal.tableNumber} IS NOW FREE
              </div>

              {/* Printable Header */}
              <div className="text-center border-b border-zinc-200 pb-4 space-y-1">
                <h3 className="text-xl font-extrabold tracking-tight text-zinc-900">{invoiceModal.restaurantName}</h3>
                <p className="text-xs text-zinc-500 font-medium">{invoiceModal.branchName}</p>
                <p className="text-[10px] text-zinc-400 font-mono">GSTIN: {invoiceModal.gstNumber}</p>
                <div className="inline-block mt-2 px-3 py-1 bg-zinc-100 rounded-full text-xs font-bold font-mono">
                  INVOICE #{invoiceModal.invoiceNumber}
                </div>
              </div>

              {/* Bill Details */}
              <div className="text-xs space-y-1 text-zinc-600 font-mono border-b border-zinc-200 pb-4">
                <div className="flex justify-between">
                  <span>Date & Time:</span>
                  <span>{new Date(invoiceModal.paidAt).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span>{invoiceModal.customerName}</span>
                </div>
                <div className="flex justify-between font-bold text-purple-700">
                  <span>Dining Location:</span>
                  <span>Table {invoiceModal.tableNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Mode:</span>
                  <span>{invoiceModal.paymentMethod}</span>
                </div>
              </div>

              {/* Itemized Table */}
              <div className="space-y-2 border-b border-zinc-200 pb-4">
                <div className="flex justify-between text-xs font-bold text-zinc-500 border-b pb-1">
                  <span>ITEM</span>
                  <span>QTY x PRICE = TOTAL</span>
                </div>
                {invoiceModal.items.map((it) => (
                  <div key={it.id} className="flex justify-between text-xs font-mono text-zinc-800">
                    <span className="truncate pr-2">{it.name}</span>
                    <span>
                      {it.quantity} x ₹{it.price} = ₹{(it.quantity * it.price).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-1 text-xs font-mono text-zinc-600 border-b border-zinc-200 pb-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{invoiceModal.subtotal.toFixed(2)}</span>
                </div>
                {invoiceModal.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span>-₹{invoiceModal.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                {invoiceModal.taxAmount > 0 && (
                  <div className="flex justify-between">
                    <span>Taxes & GST</span>
                    <span>+₹{invoiceModal.taxAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-zinc-950 pt-2 border-t border-zinc-300">
                  <span>TOTAL PAID</span>
                  <span>₹{invoiceModal.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <Button
                  onClick={() => window.print()}
                  className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-bold"
                >
                  <Printer className="h-4 w-4 mr-2" /> Print Receipt Slip
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setInvoiceModal(null)}
                  className="flex-1 border-zinc-300 text-zinc-700 hover:bg-zinc-100 rounded-xl text-xs font-bold"
                >
                  Done / Close
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
