"use client";

import React, { useState } from "react";
import { History, Search, Filter, ArrowDownLeft, ArrowUpRight, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getStockHistoryAction } from "../actions/history";

interface HistoryClientProps {
  initialData: {
    transactions: any[];
    total: number;
    pages: number;
    selectedBranchId?: string;
  };
  branches: { id: string; name: string }[];
}

export default function StockHistoryClient({
  initialData,
  branches,
}: HistoryClientProps) {
  const [transactions, setTransactions] = useState(initialData.transactions);
  const [total, setTotal] = useState(initialData.total);
  const [pages, setPages] = useState(initialData.pages);

  const [selectedBranchId, setSelectedBranchId] = useState(
    initialData.selectedBranchId || (branches[0]?.id ?? "")
  );

  const [typeFilter, setTypeFilter] = useState("ALL");
  const [reasonFilter, setReasonFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const refreshHistory = async (
    branchId = selectedBranchId,
    type = typeFilter,
    reason = reasonFilter,
    search = searchTerm,
    page = currentPage
  ) => {
    setLoading(true);
    try {
      const res = await getStockHistoryAction({
        branchId,
        type,
        reason,
        search,
        page,
        limit: 20,
      });
      setTransactions(res.transactions);
      setTotal(res.total);
      setPages(res.pages);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleBranchChange = (branchId: string) => {
    setSelectedBranchId(branchId);
    setCurrentPage(1);
    refreshHistory(branchId, typeFilter, reasonFilter, searchTerm, 1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    refreshHistory(selectedBranchId, typeFilter, reasonFilter, searchTerm, 1);
  };

  const handleTypeChange = (type: string) => {
    setTypeFilter(type);
    setCurrentPage(1);
    refreshHistory(selectedBranchId, type, reasonFilter, searchTerm, 1);
  };

  const handleReasonChange = (reason: string) => {
    setReasonFilter(reason);
    setCurrentPage(1);
    refreshHistory(selectedBranchId, typeFilter, reason, searchTerm, 1);
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900/60 p-4 rounded-xl border border-white/10">
        <div className="flex items-center gap-3">
          <Building2 className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-semibold text-zinc-300">Branch:</span>
          {branches.length > 0 ? (
            <select
              value={selectedBranchId}
              onChange={(e) => handleBranchChange(e.target.value)}
              className="bg-zinc-800 border border-white/10 text-white text-xs font-semibold rounded-lg px-3 py-1.5 focus:outline-none focus:border-amber-500"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs text-zinc-500">Main Branch</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearch} className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by item, user or invoice..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-white/10 text-white text-xs rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-amber-500"
            />
          </form>

          <select
            value={typeFilter}
            onChange={(e) => handleTypeChange(e.target.value)}
            className="bg-zinc-950 border border-white/10 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Types</option>
            <option value="STOCK_IN">STOCK IN (Arrivals)</option>
            <option value="STOCK_OUT">STOCK OUT (Deductions)</option>
          </select>

          <select
            value={reasonFilter}
            onChange={(e) => handleReasonChange(e.target.value)}
            className="bg-zinc-950 border border-white/10 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Reasons</option>
            <option value="PURCHASE_IN">Purchase In</option>
            <option value="KITCHEN_USAGE">Kitchen Usage</option>
            <option value="WASTAGE">Wastage</option>
            <option value="DAMAGED">Damaged</option>
            <option value="EXPIRED">Expired</option>
            <option value="MANUAL_ADJUSTMENT">Manual Adjustment</option>
          </select>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-zinc-900/80 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950/80 border-b border-white/10 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                <th className="p-4">Date</th>
                <th className="p-4">Item</th>
                <th className="p-4">Type</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Stock Shift (Before → After)</th>
                <th className="p-4">Reason</th>
                <th className="p-4">User / Source</th>
                <th className="p-4">Ref / Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-zinc-300">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-zinc-500">
                    Loading stock history log...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-zinc-500">
                    No stock transaction records found matching your filters.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 text-zinc-400 text-[11px] font-medium whitespace-nowrap">
                      {new Date(t.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="p-4 font-bold text-white">{t.stockItem?.name}</td>
                    <td className="p-4">
                      {t.type === "STOCK_IN" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-extrabold">
                          <ArrowDownLeft className="h-3 w-3" /> STOCK IN
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10px] font-extrabold">
                          <ArrowUpRight className="h-3 w-3" /> STOCK OUT
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-bold">
                      <span className={t.type === "STOCK_IN" ? "text-emerald-400" : "text-rose-400"}>
                        {t.type === "STOCK_IN" ? "+" : "-"}
                        {t.quantity} {t.stockItem?.unit}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-zinc-300">
                      {t.quantityBefore} {t.stockItem?.unit} →{" "}
                      <span className="text-white font-bold">{t.quantityAfter} {t.stockItem?.unit}</span>
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 text-[10px] font-semibold border border-white/5">
                        {t.reason.replace("_", " ")}
                      </span>
                    </td>
                    <td className="p-4 text-zinc-300 font-medium">
                      {t.userName || "System"}
                    </td>
                    <td className="p-4 text-zinc-400 text-[11px] max-w-xs truncate">
                      {t.notes || t.invoiceNumber || t.order?.orderNumber || "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {pages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400 bg-zinc-950/40">
            <span>
              Showing page {currentPage} of {pages} ({total} entries)
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={currentPage <= 1}
                onClick={() => {
                  const p = currentPage - 1;
                  setCurrentPage(p);
                  refreshHistory(selectedBranchId, typeFilter, reasonFilter, searchTerm, p);
                }}
                className="h-8 text-xs border-white/10"
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={currentPage >= pages}
                onClick={() => {
                  const p = currentPage + 1;
                  setCurrentPage(p);
                  refreshHistory(selectedBranchId, typeFilter, reasonFilter, searchTerm, p);
                }}
                className="h-8 text-xs border-white/10"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
