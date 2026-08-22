"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Printer, Download, CheckCircle2, QrCode, CreditCard, DollarSign } from "lucide-react";
import { motion } from "framer-motion";

interface OrderItem {
  id: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
}

interface OrderDetails {
  id: string;
  orderNumber: string;
  orderType: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: number;
  tax: number;
  gstAmount: number;
  discount: number;
  totalAmount: number;
  notes?: string | null;
  createdAt: Date;
  customer?: { name: string; mobile: string; email?: string | null } | null;
  table?: { tableNumber: string; name?: string | null } | null;
  restaurant?: { name: string; phone?: string | null; email?: string | null; gstNumber?: string | null; address?: string | null } | null;
  items: OrderItem[];
}

interface InvoiceModalProps {
  order: OrderDetails;
  onClose: () => void;
}

export default function InvoiceModal({ order, onClose }: InvoiceModalProps) {
  const handlePrint = () => {
    window.print();
  };

  const rest = order.restaurant || {
    name: "RestroMind Cafe",
    address: "100 Grand Boulevard, Suite A, NY",
    phone: "+1 (555) 234-5678",
    gstNumber: "27AAAAA1111A1Z1",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card w-full max-w-lg p-6 rounded-2xl border border-white/10 space-y-5 max-h-[90vh] overflow-y-auto print:bg-white print:text-black print:p-0 print:border-0"
      >
        {/* Printable Area Header */}
        <div className="text-center space-y-1 border-b border-white/10 pb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/10 text-purple-300 border border-purple-500/20 uppercase tracking-widest print:hidden">
            Official Tax Invoice
          </div>
          <h2 className="text-xl font-black text-white print:text-black">{rest.name}</h2>
          <p className="text-[11px] text-zinc-400 print:text-gray-600">{rest.address}</p>
          <div className="text-[10px] text-zinc-500 print:text-gray-500 flex items-center justify-center gap-3 pt-0.5">
            <span>Phone: {rest.phone || "N/A"}</span>
            <span>GST: {rest.gstNumber || "N/A"}</span>
          </div>
        </div>

        {/* Order & Customer Metadata */}
        <div className="grid grid-cols-2 gap-4 text-xs bg-zinc-900/60 print:bg-gray-100 p-3 rounded-xl border border-white/5">
          <div className="space-y-1">
            <div className="text-[10px] text-zinc-500 uppercase font-bold">Order Details</div>
            <div className="font-extrabold text-white print:text-black">{order.orderNumber}</div>
            <div className="text-[11px] text-zinc-400">Type: {order.orderType} {order.table ? `(${order.table.name || order.table.tableNumber})` : ""}</div>
            <div className="text-[11px] text-zinc-400">Date: {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
          <div className="space-y-1 text-right">
            <div className="text-[10px] text-zinc-500 uppercase font-bold">Customer Info</div>
            <div className="font-extrabold text-white print:text-black">{order.customer?.name || "Walk-in Guest"}</div>
            <div className="text-[11px] text-zinc-400">{order.customer?.mobile || "N/A"}</div>
            <div className="text-[11px] text-purple-400 font-bold">Method: {order.paymentMethod}</div>
          </div>
        </div>

        {/* Line Items Table */}
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-zinc-400 uppercase text-[10px] font-bold">
              <th className="py-2">Item</th>
              <th className="py-2 text-center">Qty</th>
              <th className="py-2 text-right">Price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-zinc-200">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-2 font-medium">{item.itemName}</td>
                <td className="py-2 text-center font-bold">{item.quantity}</td>
                <td className="py-2 text-right text-zinc-400">${item.unitPrice.toFixed(2)}</td>
                <td className="py-2 text-right font-bold">${(item.quantity * item.unitPrice).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Calculation Totals */}
        <div className="border-t border-white/10 pt-3 space-y-1.5 text-xs text-zinc-300">
          <div className="flex justify-between">
            <span className="text-zinc-400">Subtotal:</span>
            <span className="font-semibold">${order.subtotal.toFixed(2)}</span>
          </div>
          {order.tax > 0 && (
            <div className="flex justify-between text-zinc-400">
              <span>Service Tax:</span>
              <span>+${order.tax.toFixed(2)}</span>
            </div>
          )}
          {order.gstAmount > 0 && (
            <div className="flex justify-between text-zinc-400">
              <span>CGST + SGST (5%):</span>
              <span>+${order.gstAmount.toFixed(2)}</span>
            </div>
          )}
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-400 font-semibold">
              <span>Special Discount:</span>
              <span>-${order.discount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-extrabold text-white">
            <span>Net Payable Amount:</span>
            <span className="text-emerald-400 text-base">${order.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        {/* Actions (Hidden in browser print view) */}
        <div className="flex items-center justify-between border-t border-white/10 pt-4 print:hidden">
          <Button onClick={onClose} variant="ghost" className="text-zinc-400 text-xs">
            Close
          </Button>
          <div className="flex items-center gap-2">
            <Button onClick={handlePrint} className="purple-blue-gradient text-white text-xs font-semibold px-4">
              <Printer className="mr-1.5 h-4 w-4" /> Print Bill
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
