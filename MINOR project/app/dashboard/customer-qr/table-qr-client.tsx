"use client";

import React, { useState, useTransition } from "react";
import {
  createDiningTableAction,
  deleteDiningTableAction,
  getTableQRDetailsAction,
} from "@/lib/validations/actions/table-qr";
import { Button } from "@/components/ui/button";
import { QrCode, Plus, Trash2, Download, ExternalLink, RefreshCw, CheckCircle2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Branch {
  id: string;
  name: string;
}

interface DiningTable {
  id: string;
  tableNumber: string;
  branchId: string;
  branch: Branch;
}

interface Props {
  restaurantName: string;
  branches: Branch[];
  initialTables: DiningTable[];
}

export default function TableQRClient({ restaurantName, branches, initialTables }: Props) {
  const [tables, setTables] = useState<DiningTable[]>(initialTables);
  const [selectedBranchId, setSelectedBranchId] = useState<string>(branches[0]?.id || "");
  const [tableNumber, setTableNumber] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [activeQR, setActiveQR] = useState<{
    tableNumber: string;
    branchName: string;
    targetUrl: string;
    qrDataUrl: string;
  } | null>(null);

  const handleCreateTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranchId || !tableNumber.trim()) {
      setErrorMsg("Please select a branch and enter a table number.");
      return;
    }

    setErrorMsg(null);
    setSuccessMsg(null);

    startTransition(async () => {
      const res = await createDiningTableAction({
        branchId: selectedBranchId,
        tableNumber: tableNumber.trim(),
      });

      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg(res.message || "Table created successfully.");
        setTableNumber("");
        const targetBranch = branches.find((b) => b.id === selectedBranchId);
        if (res.table) {
          setTables((prev) => [...prev, res.table as DiningTable]);
        } else {
          setTables((prev) => [
            ...prev,
            {
              id: `tbl-${Date.now()}`,
              tableNumber: tableNumber.trim(),
              branchId: selectedBranchId,
              branch: { id: selectedBranchId, name: targetBranch?.name || "Main Branch" },
            },
          ]);
        }
      }
    });
  };

  const handleDeleteTable = (tableId: string) => {
    if (!confirm("Are you sure you want to delete this dining table?")) return;

    startTransition(async () => {
      const res = await deleteDiningTableAction(tableId);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setTables(tables.filter((t) => t.id !== tableId));
        setSuccessMsg("Table deleted.");
        if (activeQR) setActiveQR(null);
      }
    });
  };

  const handleGenerateQR = (tableId: string) => {
    setErrorMsg(null);
    startTransition(async () => {
      const host = window.location.host;
      const res = await getTableQRDetailsAction(tableId, host);
      if (res.error) {
        setErrorMsg(res.error);
      } else if (res.qrDataUrl && res.targetUrl) {
        setActiveQR({
          tableNumber: res.tableNumber!,
          branchName: res.branchName!,
          targetUrl: res.targetUrl,
          qrDataUrl: res.qrDataUrl,
        });
      }
    });
  };

  const [copiedUrl, setCopiedUrl] = useState(false);

  const filteredTables = selectedBranchId
    ? tables.filter((t) => t.branchId === selectedBranchId)
    : tables;

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl purple-blue-gradient flex items-center justify-center shadow-lg shadow-purple-500/20">
              <QrCode className="h-5 w-5 text-white" />
            </div>
            Customer Table QR Management
          </h1>
          <p className="text-xs md:text-sm text-zinc-400 mt-1">
            Generate, preview, and download mobile-scannable QR codes for each dining table in {restaurantName}.
          </p>
        </div>
      </div>

      {/* Alert Messages */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Branch Selector Tabs */}
      {branches.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10 no-scrollbar">
          <button
            onClick={() => setSelectedBranchId("")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              selectedBranchId === ""
                ? "bg-purple-600 text-white shadow-md shadow-purple-500/20"
                : "bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white"
            }`}
          >
            All Outlets ({tables.length})
          </button>
          {branches.map((b) => {
            const count = tables.filter((t) => t.branchId === b.id).length;
            return (
              <button
                key={b.id}
                onClick={() => setSelectedBranchId(b.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedBranchId === b.id
                    ? "bg-purple-600 text-white shadow-md shadow-purple-500/20"
                    : "bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white"
                }`}
              >
                {b.name} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Grid: Create Table Form & Table List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Table Form */}
        <div className="glass-card border border-white/10 rounded-2xl p-6 backdrop-blur-xl h-fit">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Plus className="h-4.5 w-4.5 text-purple-400" /> Add Dining Table
          </h2>

          {branches.length === 0 ? (
            <p className="text-xs text-amber-400 bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
              Please create at least one Branch in Branch Management before adding dining tables.
            </p>
          ) : (
            <form onSubmit={handleCreateTable} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Select Branch</label>
                <select
                  value={selectedBranchId || branches[0]?.id}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Table Number / Identifier</label>
                <input
                  type="text"
                  placeholder="e.g. T-01, T-02, VIP-1"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="w-full purple-blue-gradient text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-purple-500/20 hover:opacity-95"
              >
                {isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Create Dining Table"}
              </Button>
            </form>
          )}
        </div>

        {/* Existing Tables List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-base font-bold text-white">Active Dining Tables ({filteredTables.length})</h2>

          {filteredTables.length === 0 ? (
            <div className="p-12 text-center bg-zinc-900/40 border border-white/10 rounded-2xl text-zinc-500 text-xs">
              No dining tables found for this outlet. Add your first table using the form on the left!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredTables.map((t) => (
                <div
                  key={t.id}
                  className="glass-card border border-white/10 hover:border-purple-500/40 rounded-2xl p-5 backdrop-blur-xl flex flex-col justify-between gap-4 transition-all shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] text-purple-400 font-extrabold uppercase tracking-widest">
                        {t.branch.name}
                      </span>
                      <h3 className="text-lg font-extrabold text-white mt-0.5">Table {t.tableNumber}</h3>
                    </div>
                    <button
                      onClick={() => handleDeleteTable(t.id)}
                      className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      title="Delete Table"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <Button
                    onClick={() => handleGenerateQR(t.id)}
                    disabled={isPending}
                    variant="outline"
                    className="w-full border-white/10 hover:bg-purple-500/15 hover:border-purple-500/30 text-zinc-200 hover:text-purple-300 rounded-xl text-xs font-bold"
                  >
                    <QrCode className="h-4 w-4 mr-2 text-purple-400" /> Generate / View QR Code
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QR Code Modal Display */}
      <AnimatePresence>
        {activeQR && (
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
              className="bg-zinc-950 border border-white/10 rounded-3xl p-6 md:p-8 max-w-md w-full text-center space-y-6 shadow-2xl relative"
            >
              <div>
                <span className="text-xs font-extrabold text-purple-400 uppercase tracking-widest">
                  {activeQR.branchName}
                </span>
                <h3 className="text-2xl font-extrabold text-white mt-1">Table {activeQR.tableNumber} QR Code</h3>
                <p className="text-xs text-zinc-400 mt-1">Mobile Scannable QR (High-Res 512x512)</p>
              </div>

              {/* QR Image Container */}
              <div className="bg-white p-6 rounded-2xl shadow-inner inline-block mx-auto border border-zinc-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeQR.qrDataUrl}
                  alt={`Table ${activeQR.tableNumber} QR Code`}
                  className="w-64 h-64 mx-auto object-contain"
                />
              </div>

              {/* Target Scannable URL */}
              <div className="bg-zinc-900 p-3 rounded-xl border border-white/10 text-left space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Customer Ordering URL</span>
                  <button
                    onClick={() => handleCopyUrl(activeQR.targetUrl)}
                    className="text-[10px] text-purple-400 hover:text-purple-300 font-bold"
                  >
                    {copiedUrl ? "Copied!" : "Copy Link"}
                  </button>
                </div>
                <p className="text-xs text-purple-300 font-mono break-all truncate">{activeQR.targetUrl}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <a
                  href={activeQR.qrDataUrl}
                  download={`QR-Table-${activeQR.tableNumber}.png`}
                  className="flex-1"
                >
                  <Button className="w-full purple-blue-gradient text-white rounded-xl text-xs font-bold">
                    <Download className="h-4 w-4 mr-2" /> Download QR
                  </Button>
                </a>
                <a
                  href={activeQR.targetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full border-white/10 text-white hover:bg-white/5 rounded-xl text-xs font-bold">
                    <ExternalLink className="h-4 w-4 mr-2" /> Test Open
                  </Button>
                </a>
              </div>

              <Button
                variant="ghost"
                onClick={() => setActiveQR(null)}
                className="w-full text-zinc-400 hover:text-white text-xs"
              >
                Close
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

