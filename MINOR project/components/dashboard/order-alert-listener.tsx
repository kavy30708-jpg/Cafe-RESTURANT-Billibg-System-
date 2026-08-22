"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { getLatestRestaurantOrdersAction } from "@/lib/validations/actions/order-alerts";
import { speakNewOrderAnnouncement, playOrderChimeSound } from "@/lib/audio";
import {
  Bell,
  Volume2,
  VolumeX,
  X,
  ExternalLink,
  Utensils,
  Receipt,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface OrderAlert {
  id: string;
  orderNumber: string;
  restaurantId: string;
  branchId: string;
  branchName: string;
  tableId?: string | null;
  tableNumber: string;
  customerId?: string | null;
  customerName: string;
  customerPhone?: string | null;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
}

interface Props {
  restaurantId: string;
}

const LOCAL_STORAGE_KEY = "restomind_alerted_order_ids";

export default function OrderAlertListener({ restaurantId }: Props) {
  const [activeAlert, setActiveAlert] = useState<OrderAlert | null>(null);
  const [selectedOrderModal, setSelectedOrderModal] = useState<OrderAlert | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);

  const processedIdsRef = useRef<Set<string>>(new Set());
  const initialLoadRef = useRef<boolean>(true);

  // Initialize processed IDs from localStorage on client mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        parsed.forEach((id) => processedIdsRef.current.add(id));
      }
    } catch (e) {
      console.warn("Failed to load alerted order IDs from localStorage:", e);
    }
  }, []);

  // Web Audio Context Chime sound synthesizer
  const playChimeSound = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const playTone = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);

        gain.gain.setValueAtTime(0.3, ctx.currentTime + startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + startTime);
        osc.stop(ctx.currentTime + startTime + duration);
      };

      // Play double chime (880Hz & 1174.66Hz)
      playTone(880, 0, 0.3);
      playTone(1174.66, 0.2, 0.5);
    } catch (e) {
      console.warn("Audio chime play error:", e);
    }
  }, []);

  // SpeechSynthesis Voice Announcement
  const speakAnnouncement = useCallback((text: string) => {
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    } catch (e) {
      console.warn("SpeechSynthesis error:", e);
    }
  }, []);

  const soundEnabledRef = useRef<boolean>(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const triggerNewOrderAlert = useCallback((order: OrderAlert) => {
    setActiveAlert(order);

    if (soundEnabledRef.current) {
      speakNewOrderAnnouncement(order.tableNumber || "T-01", 1.0);
    }
  }, []);

  // In-flight guard to prevent duplicate concurrent API requests
  const isFetchingRef = useRef<boolean>(false);

  // Smart polling for latest orders (6-second interval, tab-visibility aware)
  useEffect(() => {
    if (!restaurantId) return;

    const checkNewOrders = async () => {
      // Avoid polling when browser tab is hidden/inactive or request is in-flight
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      if (isFetchingRef.current) return;

      try {
        isFetchingRef.current = true;
        const orders = await getLatestRestaurantOrdersAction(restaurantId);
        if (!orders || orders.length === 0) return;

        if (initialLoadRef.current) {
          // On first load, mark all existing DB orders as processed to prevent old alerts
          orders.forEach((ord) => processedIdsRef.current.add(ord.id));
          initialLoadRef.current = false;
          return;
        }

        // Find genuinely new orders
        const newOrders = orders.filter((ord) => !processedIdsRef.current.has(ord.id));

        if (newOrders.length > 0) {
          // Alert for the newest order
          const latestNew = newOrders[0];
          newOrders.forEach((ord) => processedIdsRef.current.add(ord.id));

          // Save updated processed IDs to localStorage
          try {
            const arr = Array.from(processedIdsRef.current).slice(-100);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(arr));
          } catch (e) {}

          triggerNewOrderAlert(latestNew as OrderAlert);
        }
      } catch (err) {
        console.error("Order alert check error:", err);
      } finally {
        isFetchingRef.current = false;
      }
    };

    // Initial check
    checkNewOrders();

    // Poll interval every 6000ms (6 seconds)
    const interval = setInterval(checkNewOrders, 6000);
    return () => clearInterval(interval);
  }, [restaurantId, triggerNewOrderAlert]);

  // Handle user enabling sound/audio permission
  const unlockAudioPermission = () => {
    setAudioUnlocked(true);
    setSoundEnabled(true);
    playChimeSound();
    speakAnnouncement("Order alerts enabled.");
  };

  return (
    <>
      {/* Sound Toggle Button in Header / Staff Toolbar */}
      <div className="fixed top-4 right-20 z-50 hidden sm:flex items-center gap-2">
        <button
          onClick={() => {
            if (!audioUnlocked) {
              unlockAudioPermission();
            } else {
              setSoundEnabled(!soundEnabled);
            }
          }}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border backdrop-blur-md transition-all shadow-md ${
            soundEnabled
              ? "bg-purple-500/20 border-purple-500/30 text-purple-300 hover:bg-purple-500/30"
              : "bg-zinc-900/80 border-white/10 text-zinc-400 hover:text-white"
          }`}
          title={soundEnabled ? "Order Sound Alerts Active" : "Order Sound Alerts Muted"}
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-purple-400 animate-pulse" /> : <VolumeX className="h-3.5 w-3.5 text-zinc-500" />}
          <span>{soundEnabled ? "Alerts ON" : "Enable Sound"}</span>
        </button>
      </div>

      {/* TOP-RIGHT VISUAL ALERT TOAST */}
      <AnimatePresence>
        {activeAlert && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="fixed top-5 right-5 z-50 w-full max-w-sm bg-gradient-to-r from-purple-950 via-zinc-900 to-blue-950 border-2 border-purple-500 rounded-3xl p-5 shadow-2xl shadow-purple-500/30 backdrop-blur-2xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 animate-bounce">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-extrabold text-purple-400 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> NEW ORDER RECEIVED
                  </span>
                  <h4 className="font-extrabold text-white text-base leading-tight">
                    Order #{activeAlert.orderNumber}
                  </h4>
                </div>
              </div>

              <button
                onClick={() => setActiveAlert(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Alert Quick Details */}
            <div className="bg-zinc-950/80 border border-white/10 p-3 rounded-2xl space-y-1 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-purple-300 font-bold text-sm">Table: {activeAlert.tableNumber}</span>
                <span className="text-emerald-400 font-extrabold text-sm">₹{activeAlert.totalAmount.toFixed(2)}</span>
              </div>
              <p className="text-zinc-400">
                Customer: <span className="text-white font-medium">{activeAlert.customerName}</span>
              </p>
              <p className="text-zinc-400">
                Items: <span className="text-white font-medium">{activeAlert.items.length} items ordered</span>
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  setSelectedOrderModal(activeAlert);
                  setActiveAlert(null);
                }}
                className="w-full purple-blue-gradient text-white font-bold text-xs rounded-xl h-10 shadow-lg shadow-purple-500/20"
              >
                <ExternalLink className="h-4 w-4 mr-1.5" /> VIEW ORDER DETAILS
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FULL ORDER DETAILS MODAL */}
      <AnimatePresence>
        {selectedOrderModal && (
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
              className="bg-zinc-900 border border-white/10 rounded-3xl p-6 md:p-8 max-w-lg w-full text-white space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">
                    {selectedOrderModal.branchName}
                  </span>
                  <h3 className="text-2xl font-extrabold text-white mt-0.5">
                    Order #{selectedOrderModal.orderNumber}
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Placed at {new Date(selectedOrderModal.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOrderModal(null)}
                  className="p-2 text-zinc-400 hover:text-white rounded-xl bg-white/5"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Order Context Details */}
              <div className="grid grid-cols-2 gap-3 bg-zinc-950 p-4 rounded-2xl border border-white/5 text-xs">
                <div>
                  <span className="text-zinc-500 font-semibold block">Dining Location</span>
                  <span className="text-purple-300 font-bold text-sm">Table {selectedOrderModal.tableNumber}</span>
                </div>
                <div>
                  <span className="text-zinc-500 font-semibold block">Customer Name</span>
                  <span className="text-white font-bold text-sm">{selectedOrderModal.customerName}</span>
                </div>
                <div>
                  <span className="text-zinc-500 font-semibold block">Status</span>
                  <span className="inline-block px-2.5 py-0.5 mt-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-[10px] uppercase">
                    {selectedOrderModal.status}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-semibold block">Total Items</span>
                  <span className="text-white font-bold text-sm">{selectedOrderModal.items.length} Items</span>
                </div>
              </div>

              {/* Itemized Order Table */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Ordered Items</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
                  {selectedOrderModal.items.map((it) => (
                    <div
                      key={it.id}
                      className="flex justify-between items-center bg-zinc-950/60 p-3 rounded-xl border border-white/5 text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">{it.name}</span>
                        <span className="text-zinc-500 block text-[11px]">₹{it.price.toFixed(2)} each</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="px-2 py-0.5 bg-purple-500/20 rounded-md font-bold text-purple-300">
                          {it.quantity}x
                        </span>
                        <span className="font-extrabold text-white w-16 text-right">
                          ₹{(it.price * it.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Breakdown */}
              <div className="border-t border-white/10 pt-4 space-y-1.5 text-xs text-zinc-400">
                <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-white/10">
                  <span>Grand Total</span>
                  <span className="text-emerald-400">₹{selectedOrderModal.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={() => setSelectedOrderModal(null)}
                className="w-full h-11 purple-blue-gradient text-white font-bold rounded-xl"
              >
                Close Order Details
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
