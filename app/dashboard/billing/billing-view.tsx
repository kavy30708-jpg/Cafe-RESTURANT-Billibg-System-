"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Receipt, Search, Plus, Trash2, Printer, CreditCard, DollarSign, QrCode, CheckCircle2, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createOrder, getOrderDetails } from "@/lib/validations/actions/order";
import InvoiceModal from "../orders/invoice-modal";

interface MenuItem {
  id: string;
  name: string;
  price: number;
  category?: { name: string } | null;
}

interface BillingViewProps {
  restaurant: any;
  customers: { id: string; name: string; mobile: string }[];
  tables: { id: string; tableNumber: string; name: string | null }[];
  menuItems: MenuItem[];
}

export default function BillingView({
  restaurant,
  customers,
  tables,
  menuItems,
}: BillingViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedTableId, setSelectedTableId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "UPI">("CASH");
  const [discount, setDiscount] = useState<number>(0);
  const [taxRate, setTaxRate] = useState<number>(5);
  const [cart, setCart] = useState<{ menuItemId: string; itemName: string; quantity: number; unitPrice: number }[]>([]);
  const [isPending, startTransition] = useTransition();
  const [activeInvoice, setActiveInvoice] = useState<any | null>(null);

  const filteredMenu = menuItems.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addToCart = (item: MenuItem) => {
    const existingIndex = cart.findIndex((c) => c.menuItemId === item.id);
    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { menuItemId: item.id, itemName: item.name, quantity: 1, unitPrice: item.price }]);
    }
  };

  const updateCartQty = (index: number, delta: number) => {
    const updated = [...cart];
    updated[index].quantity += delta;
    if (updated[index].quantity <= 0) {
      updated.splice(index, 1);
    }
    setCart(updated);
  };

  const subtotal = cart.reduce((sum, c) => sum + c.quantity * c.unitPrice, 0);
  const taxAmount = (subtotal * taxRate) / 100;
  const gstAmount = (subtotal * 5) / 100; // 5% GST
  const grandTotal = Math.max(0, subtotal + taxAmount + gstAmount - discount);

  const handleGenerateBill = async () => {
    if (cart.length === 0) {
      toast.error("Please add at least one item to generate a bill.");
      return;
    }

    startTransition(async () => {
      const res = await createOrder({
        orderType: selectedTableId ? "DINE_IN" : "TAKEAWAY",
        customerId: selectedCustomerId || null,
        tableId: selectedTableId || null,
        paymentMethod,
        discount: Number(discount),
        tax: Number(taxRate),
        gstAmount,
        items: cart,
      });

      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(res?.message);
        if (res?.orderId) {
          const details = await getOrderDetails(res.orderId);
          if (details) setActiveInvoice(details);
        }
        setCart([]);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/20">
            <Receipt className="h-3.5 w-3.5 text-teal-400" /> Module 2 &bull; Billing Terminal
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">POS Billing System</h1>
          <p className="text-xs text-zinc-400">Generate instant bills, calculate GST & discounts, accept Cash/Card/UPI, and print tax invoices.</p>
        </div>

        <div className="flex items-center gap-2">
          {activeInvoice && (
            <Button onClick={() => setActiveInvoice(activeInvoice)} className="purple-blue-gradient text-white text-xs font-semibold px-4 py-2.5 rounded-xl">
              <Printer className="mr-1.5 h-4 w-4" /> Print Last Bill
            </Button>
          )}
        </div>
      </div>

      {/* POS Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Quick Dish Terminal (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes or categories..."
              className="pl-9 bg-zinc-900/60 border-white/10 text-xs text-white rounded-xl focus:border-purple-500"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[520px] overflow-y-auto pr-1">
            {filteredMenu.map((item) => (
              <button
                key={item.id}
                onClick={() => addToCart(item)}
                className="glass-card p-3 rounded-xl border border-white/5 hover:border-purple-500/30 text-left hover:scale-[1.02] active:scale-[0.98] transition-all flex flex-col justify-between h-28"
              >
                <div>
                  <div className="text-[10px] text-zinc-500 font-bold uppercase truncate">{item.category?.name || "General"}</div>
                  <div className="font-bold text-xs text-white leading-tight mt-0.5 line-clamp-2">{item.name}</div>
                </div>
                <div className="flex items-center justify-between border-t border-white/5 pt-2">
                  <span className="font-black text-emerald-400 text-xs">${item.price.toFixed(2)}</span>
                  <span className="text-[10px] bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-full font-bold">+ Add</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Real-time Register & Invoice Calculation (5 cols) */}
        <div className="lg:col-span-5 glass-card p-5 rounded-2xl border border-white/5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-purple-400" /> Current Checkout Cart
              </h3>
              <span className="text-xs text-purple-400 font-bold">{cart.length} Items</span>
            </div>

            {/* Customer & Table Selector */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[10px] text-zinc-400 font-bold block mb-1">Customer</label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full p-2 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs"
                >
                  <option value="">Walk-in Guest</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-zinc-400 font-bold block mb-1">Table</label>
                <select
                  value={selectedTableId}
                  onChange={(e) => setSelectedTableId(e.target.value)}
                  className="w-full p-2 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs"
                >
                  <option value="">Takeaway / Counter</option>
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>{t.name || t.tableNumber}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Cart Line Items */}
            <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <div className="p-8 text-center text-xs text-zinc-500 italic border border-dashed border-white/5 rounded-xl">
                  Cart is empty. Tap dishes on the left terminal to add items.
                </div>
              ) : (
                cart.map((c, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-zinc-900/60 border border-white/5 text-xs">
                    <div className="truncate max-w-[140px]">
                      <div className="font-bold text-white truncate">{c.itemName}</div>
                      <div className="text-[10px] text-zinc-500">${c.unitPrice.toFixed(2)} each</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => updateCartQty(idx, -1)} className="h-6 w-6 rounded-lg bg-zinc-800 text-white text-xs font-bold hover:bg-zinc-700">-</button>
                      <span className="font-bold text-white text-xs w-4 text-center">{c.quantity}</span>
                      <button type="button" onClick={() => updateCartQty(idx, 1)} className="h-6 w-6 rounded-lg bg-zinc-800 text-white text-xs font-bold hover:bg-zinc-700">+</button>
                      <span className="font-bold text-emerald-400 text-xs ml-1">${(c.quantity * c.unitPrice).toFixed(2)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Financial Calculations */}
            <div className="border-t border-white/5 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal:</span>
                <span className="font-bold text-white">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>GST (5%):</span>
                <span className="font-bold text-white">+${gstAmount.toFixed(2)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="text-[10px] text-zinc-400 font-bold block mb-1">Discount ($)</label>
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="bg-zinc-900 border-white/10 text-white text-xs h-8"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-zinc-400 font-bold block mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full p-1.5 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs font-bold"
                  >
                    <option value="CASH">CASH</option>
                    <option value="CARD">CARD</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-base font-extrabold text-white">
                <span>Grand Total:</span>
                <span className="text-emerald-400 text-lg">${grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <Button
            onClick={handleGenerateBill}
            disabled={isPending || cart.length === 0}
            className="w-full purple-blue-gradient text-white font-extrabold text-xs py-3 rounded-xl shadow-lg"
          >
            {isPending ? "Generating Bill..." : "Generate Bill & Print Receipt"}
          </Button>
        </div>
      </div>

      {/* Invoice Modal */}
      {activeInvoice && (
        <InvoiceModal order={activeInvoice} onClose={() => setActiveInvoice(null)} />
      )}
    </div>
  );
}
