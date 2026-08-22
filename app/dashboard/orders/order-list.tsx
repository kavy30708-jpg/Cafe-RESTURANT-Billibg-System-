"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShoppingCart, Plus, Search, Trash2, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createOrder, updateOrderStatus, updatePaymentStatus, deleteOrder, getOrders, getOrderDetails } from "@/lib/validations/actions/order";
import InvoiceModal from "./invoice-modal";

interface OrderItem {
  id: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
}

interface Order {
  id: string;
  orderNumber: string;
  orderType: string;
  status: "PENDING" | "ACCEPTED" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED";
  paymentStatus: "PENDING" | "PAID" | "REFUND";
  paymentMethod: "CASH" | "CARD" | "UPI";
  subtotal: number;
  tax: number;
  gstAmount: number;
  discount: number;
  totalAmount: number;
  createdAt: Date;
  customer?: { id: string; name: string; mobile: string } | null;
  table?: { id: string; tableNumber: string; name: string | null } | null;
  items: OrderItem[];
}

interface OrderListProps {
  initialOrders: Order[];
  initialTotal: number;
  pendingCount: number;
  todayRevenue: number;
  customers: { id: string; name: string; mobile: string }[];
  tables: { id: string; tableNumber: string; name: string | null }[];
  menuItems: { id: string; name: string; price: number }[];
}

export default function OrderList({
  initialOrders,
  initialTotal,
  customers,
  tables,
  menuItems,
}: OrderListProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [total, setTotal] = useState(initialTotal);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const [activeInvoice, setActiveInvoice] = useState<any | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const [orderType, setOrderType] = useState("DINE_IN");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedTableId, setSelectedTableId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "UPI">("CASH");
  const [discount] = useState(0);
  const [cart, setCart] = useState<{ menuItemId: string; itemName: string; quantity: number; unitPrice: number }[]>([]);

  const fetchOrders = (newQuery = query, newStatus = statusFilter, newPage = page) => {
    startTransition(async () => {
      const res = await getOrders(newQuery, newStatus, "all", newPage, 10);
      setOrders(res.orders as any);
      setTotal(res.total);
    });
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setPage(1);
    fetchOrders(val, statusFilter, 1);
  };

  const addItemToCart = (item: { id: string; name: string; price: number }) => {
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

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error("Please add at least one item to the order cart.");
      return;
    }

    startTransition(async () => {
      const res = await createOrder({
        orderType,
        customerId: selectedCustomerId || null,
        tableId: selectedTableId || null,
        paymentMethod,
        discount: Number(discount),
        tax: 5,
        items: cart,
      });

      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(res?.message);
        setCreateModalOpen(false);
        setCart([]);
        fetchOrders();
      }
    });
  };

  const handleStatusChange = async (orderId: string, status: any) => {
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, status);
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        fetchOrders();
      }
    });
  };

  const handlePaymentChange = async (orderId: string, pStatus: any) => {
    startTransition(async () => {
      const res = await updatePaymentStatus(orderId, pStatus);
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        fetchOrders();
      }
    });
  };

  const handleViewInvoice = async (orderId: string) => {
    startTransition(async () => {
      const details = await getOrderDetails(orderId);
      if (details) {
        setActiveInvoice(details);
      } else {
        toast.error("Failed to load invoice details.");
      }
    });
  };

  const handleDeleteOrder = async (id: string, num: string) => {
    if (!confirm(`Delete order ${num}?`)) return;
    startTransition(async () => {
      const res = await deleteOrder(id);
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        fetchOrders();
      }
    });
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      ACCEPTED: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      PREPARING: "bg-purple-500/10 text-purple-400 border-purple-500/20",
      READY: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
      COMPLETED: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      CANCELLED: "bg-red-500/10 text-red-400 border-red-500/20",
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${styles[status] || "bg-zinc-800 text-zinc-400"}`}>
        {status}
      </span>
    );
  };

  const subtotalCart = cart.reduce((sum, c) => sum + c.quantity * c.unitPrice, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/20">
            <ShoppingCart className="h-3.5 w-3.5 text-blue-400" /> Module 2 &bull; POS & Orders
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Order & Billing System</h1>
          <p className="text-xs text-zinc-400">Order lifecycle management, status workflows, tax invoices, and payment receipts.</p>
        </div>

        <Button onClick={() => setCreateModalOpen(true)} className="purple-blue-gradient text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Create New Order
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card p-4 rounded-xl border border-white/5">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            value={query}
            onChange={handleSearch}
            placeholder="Search order number or customer..."
            className="pl-9 bg-zinc-900/60 border-white/10 text-xs text-white rounded-xl focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {["all", "PENDING", "ACCEPTED", "PREPARING", "READY", "COMPLETED", "CANCELLED"].map((st) => (
            <button
              key={st}
              onClick={() => { setStatusFilter(st); setPage(1); fetchOrders(query, st, 1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st ? "bg-purple-500 text-white" : "bg-white/5 text-zinc-400 hover:text-white"
              }`}
            >
              {st === "all" ? "All Orders" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {orders.length === 0 ? (
          <div className="col-span-full glass-card p-8 text-center text-xs text-zinc-500 italic rounded-2xl border border-white/5">
            No orders match your filter criteria. Click &quot;Create New Order&quot; to initiate a sale.
          </div>
        ) : (
          orders.map((ord) => (
            <div key={ord.id} className="glass-card p-5 rounded-2xl border border-white/5 hover:border-purple-500/20 transition-all flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between border-b border-white/5 pb-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-white">{ord.orderNumber}</h3>
                    <p className="text-[10px] text-zinc-400 font-semibold">{ord.orderType} {ord.table ? `• ${ord.table.name || ord.table.tableNumber}` : ""}</p>
                  </div>
                  {getStatusBadge(ord.status)}
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-500 font-medium">Customer:</span>
                    <span className="font-bold">{ord.customer ? ord.customer.name : "Walk-in Guest"}</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-500 font-medium">Items Count:</span>
                    <span className="font-bold">{ord.items?.length || 0} Dishes</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500 font-medium">Payment:</span>
                    <span className={`text-[10px] font-extrabold uppercase ${ord.paymentStatus === "PAID" ? "text-emerald-400" : "text-amber-400"}`}>
                      {ord.paymentStatus} ({ord.paymentMethod})
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/5 text-sm font-extrabold text-white">
                    <span>Total Bill:</span>
                    <span className="text-emerald-400">${ord.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/5 pt-3">
                <div className="flex items-center gap-2">
                  <select
                    value={ord.status}
                    onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                    className="flex-grow p-2 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs font-semibold"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="ACCEPTED">ACCEPTED</option>
                    <option value="PREPARING">PREPARING</option>
                    <option value="READY">READY</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>

                  {ord.paymentStatus !== "PAID" && (
                    <Button onClick={() => handlePaymentChange(ord.id, "PAID")} size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px]">
                      Mark Paid
                    </Button>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <Button onClick={() => handleViewInvoice(ord.id)} variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300 text-xs px-0">
                    <FileText className="h-3.5 w-3.5 mr-1" /> View & Print Invoice
                  </Button>
                  <Button onClick={() => handleDeleteOrder(ord.id, ord.orderNumber)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-500 hover:text-red-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Invoice Modal */}
      {activeInvoice && (
        <InvoiceModal order={activeInvoice} onClose={() => setActiveInvoice(null)} />
      )}

      {/* Create Order Modal */}
      <AnimatePresence>
        {createModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card w-full max-w-2xl p-6 rounded-2xl border border-white/10 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="text-base font-bold text-white">Create New POS Order</h3>
                <button onClick={() => setCreateModalOpen(false)} className="text-zinc-500 hover:text-white">&times;</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Left: Dish Selector */}
                <div className="space-y-3 border-r border-white/5 pr-4">
                  <label className="font-bold text-zinc-300 block">Available Dishes</label>
                  <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                    {menuItems.map((m) => (
                      <div key={m.id} className="flex items-center justify-between p-2 rounded-xl border border-white/5 bg-zinc-900/60">
                        <div>
                          <div className="font-bold text-white">{m.name}</div>
                          <div className="text-emerald-400 font-semibold">${m.price.toFixed(2)}</div>
                        </div>
                        <Button onClick={() => addItemToCart(m)} size="sm" className="bg-purple-600 hover:bg-purple-500 text-white h-7 px-2 text-[11px]">
                          + Add
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Cart & Order Info */}
                <form onSubmit={handleCreateOrder} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-zinc-400 font-bold block mb-1">Order Type</label>
                      <select value={orderType} onChange={(e) => setOrderType(e.target.value)} className="w-full p-2 rounded-xl bg-zinc-900 border border-white/10 text-white">
                        <option value="DINE_IN">DINE_IN</option>
                        <option value="TAKEAWAY">TAKEAWAY</option>
                        <option value="DELIVERY">DELIVERY</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-zinc-400 font-bold block mb-1">Payment Method</label>
                      <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as any)} className="w-full p-2 rounded-xl bg-zinc-900 border border-white/10 text-white">
                        <option value="CASH">CASH</option>
                        <option value="CARD">CARD</option>
                        <option value="UPI">UPI</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-zinc-400 font-bold block mb-1">Customer</label>
                      <select value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)} className="w-full p-2 rounded-xl bg-zinc-900 border border-white/10 text-white">
                        <option value="">Walk-in Guest</option>
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-zinc-400 font-bold block mb-1">Table</label>
                      <select value={selectedTableId} onChange={(e) => setSelectedTableId(e.target.value)} className="w-full p-2 rounded-xl bg-zinc-900 border border-white/10 text-white">
                        <option value="">No Table</option>
                        {tables.map((t) => (
                          <option key={t.id} value={t.id}>{t.name || t.tableNumber}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-2 border-t border-white/5 pt-2">
                    <label className="font-bold text-zinc-300 block">Order Cart ({cart.length} items)</label>
                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                      {cart.length === 0 ? (
                        <div className="text-zinc-500 italic text-[11px]">Click &quot;+ Add&quot; on dishes to fill cart.</div>
                      ) : (
                        cart.map((c, idx) => (
                          <div key={idx} className="flex items-center justify-between text-zinc-300">
                            <span className="truncate max-w-[120px]">{c.itemName}</span>
                            <div className="flex items-center gap-1.5">
                              <button type="button" onClick={() => updateCartQty(idx, -1)} className="px-1.5 bg-zinc-800 rounded text-white">-</button>
                              <span className="font-bold">{c.quantity}</span>
                              <button type="button" onClick={() => updateCartQty(idx, 1)} className="px-1.5 bg-zinc-800 rounded text-white">+</button>
                              <span className="font-semibold text-emerald-400 ml-1">${(c.quantity * c.unitPrice).toFixed(2)}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="flex justify-between font-bold text-white border-t border-white/5 pt-2">
                      <span>Subtotal:</span>
                      <span className="text-emerald-400">${subtotalCart.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 border-t border-white/5 pt-3">
                    <Button type="button" onClick={() => setCreateModalOpen(false)} variant="ghost" className="text-zinc-400">Cancel</Button>
                    <Button type="submit" disabled={isPending || cart.length === 0} className="purple-blue-gradient text-white">
                      {isPending ? "Generating Order..." : "Confirm & Create Order"}
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
