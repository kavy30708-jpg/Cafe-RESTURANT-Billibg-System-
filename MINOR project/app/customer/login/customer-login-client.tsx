"use client";

import React, { useState, useTransition } from "react";
import { continueAsCustomerAction } from "@/app/customer/actions";
import { useRouter } from "next/navigation";
import { Utensils, UserCheck, LogIn, UserPlus, Sparkles, ShieldCheck, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface Props {
  restaurantName: string;
  branchName: string;
  tableNumber: string;
  restaurantId?: string;
  branchId?: string;
  tableId?: string;
  token?: string;
  error?: string | null;
}

export default function CustomerLoginClient({
  restaurantName,
  branchName,
  tableNumber,
  restaurantId,
  branchId,
  tableId,
  token,
  error,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<"welcome" | "login" | "register">("welcome");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");

  const handleContinueAsCustomer = () => {
    setAuthError(null);

    const cleanName = customerName.trim();
    if (!cleanName || cleanName.length < 2) {
      setAuthError("Please enter your Full Name (minimum 2 characters).");
      return;
    }

    let cleanMobile = customerMobile.trim().replace(/\D/g, "");
    if (cleanMobile.length > 10) cleanMobile = cleanMobile.slice(-10);

    if (!cleanMobile || !/^[6-9]\d{9}$/.test(cleanMobile)) {
      setAuthError("Please enter a valid 10-digit Indian Mobile Number (e.g. 9876543210).");
      return;
    }

    startTransition(async () => {
      const res = await continueAsCustomerAction({
        restaurantId,
        branchId,
        tableId,
        tableNumber,
        token,
        customerName: cleanName,
        customerMobile: cleanMobile,
      });

      if ("error" in res && res.error) {
        setAuthError(res.error as string);
      } else {
        router.push("/customer/dashboard");
      }
    });
  };

  const handleCustomerLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) {
      setAuthError("Please enter your email address.");
      return;
    }

    setAuthError(null);
    startTransition(async () => {
      const res = await continueAsCustomerAction({
        restaurantId,
        branchId,
        tableId,
        tableNumber,
        token,
        customerName: customerName.trim() || undefined,
        customerMobile: customerMobile.trim() || undefined,
      });

      if ("error" in res && res.error) {
        setAuthError(res.error as string);
      } else {
        router.push("/customer/dashboard");
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#080A0A] text-[#F8FAFC] flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-gold-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-zinc-900/80 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-2xl shadow-2xl space-y-6 relative z-10 glow-card"
      >
        {/* Header / Logo */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-gold-400" /> RestoMind AI Customer Portal
          </div>

          <div className="h-14 w-14 rounded-2xl emerald-gold-gradient flex items-center justify-center mx-auto shadow-lg shadow-emerald-900/30">
            <Utensils className="h-7 w-7 text-white" />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">{restaurantName}</h1>
            <p className="text-xs text-zinc-400 font-medium mt-0.5">{branchName}</p>
          </div>

          {/* Table Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-zinc-950 border border-gold-500/30 text-gold-300 font-bold text-sm shadow-inner">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Table {tableNumber}</span>
          </div>
        </div>

        {/* Error Banner */}
        {(error || authError) && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <p>{error || authError}</p>
          </div>
        )}

        {/* Dynamic Tab Views */}
        {activeTab === "welcome" && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4 pt-2"
          >
            {/* Mandatory Customer Info Form */}
            <div className="space-y-3 bg-zinc-950/80 p-4 rounded-2xl border border-emerald-500/30">
              <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <UserCheck className="h-3.5 w-3.5 text-gold-400" /> Customer Details Required
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kavy Patel"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setAuthError(null);
                  }}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-300 mb-1">
                  Mobile Number <span className="text-red-400">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  maxLength={13}
                  value={customerMobile}
                  onChange={(e) => {
                    setCustomerMobile(e.target.value);
                    setAuthError(null);
                  }}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
            </div>

            {/* Primary Action: Continue as Customer */}
            <Button
              onClick={handleContinueAsCustomer}
              disabled={isPending}
              className="w-full h-12 emerald-gold-gradient text-white font-bold text-base rounded-2xl shadow-lg shadow-emerald-900/30 hover:opacity-95 transition-all flex items-center justify-center gap-2"
            >
              <UserCheck className="h-5 w-5" />
              {isPending ? "Connecting..." : "Continue to Menu"}
            </Button>

            <p className="text-[11px] text-zinc-500 text-center">
              Table session securely saved • No password required
            </p>
          </motion.div>
        )}

        {activeTab === "login" && (
          <motion.form
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleCustomerLoginSubmit}
            className="space-y-4 pt-2"
          >
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Customer Email</label>
              <input
                type="email"
                placeholder="customer@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-950 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-950 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-11 purple-blue-gradient text-white font-bold rounded-xl"
            >
              {isPending ? "Logging in..." : "Login to Table " + tableNumber}
            </Button>

            <button
              type="button"
              onClick={() => setActiveTab("welcome")}
              className="w-full text-xs text-zinc-400 hover:text-white pt-2 text-center"
            >
              ← Back to Customer Welcome
            </button>
          </motion.form>
        )}

        {activeTab === "register" && (
          <motion.form
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleCustomerLoginSubmit}
            className="space-y-4 pt-2"
          >
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Full Name</label>
              <input
                type="text"
                placeholder="John Doe"
                className="w-full px-4 py-3 bg-zinc-950 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="customer@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-950 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-11 purple-blue-gradient text-white font-bold rounded-xl"
            >
              {isPending ? "Creating Account..." : "Create Account & Continue"}
            </Button>

            <button
              type="button"
              onClick={() => setActiveTab("welcome")}
              className="w-full text-xs text-zinc-400 hover:text-white pt-2 text-center"
            >
              ← Back to Customer Welcome
            </button>
          </motion.form>
        )}
      </motion.div>
    </div>
  );
}
