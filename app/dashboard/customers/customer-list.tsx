"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, Search, Plus, Trash2, Edit, Award, ShoppingBag, History } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createCustomer, updateCustomer, deleteCustomer, getCustomers, getCustomerOrderHistory } from "@/lib/validations/actions/customer";

interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string | null;
  address: string | null;
  totalOrders: number;
  totalSpending: number;
  loyaltyPoints: number;
  createdAt: Date;
}

interface CustomerListProps {
  initialCustomers: Customer[];
  initialTotal: number;
}

export default function CustomerList({ initialCustomers, initialTotal }: CustomerListProps) {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [total, setTotal] = useState(initialTotal);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [orderHistory, setOrderHistory] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    address: "",
    loyaltyPoints: 0,
  });

  const fetchCustomers = (newQuery = query, newPage = page) => {
    startTransition(async () => {
      const res = await getCustomers(newQuery, newPage, 10);
      setCustomers(res.customers as any);
      setTotal(res.total);
    });
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setPage(1);
    fetchCustomers(val, 1);
  };

  const openCreateModal = () => {
    setEditingCustomer(null);
    setFormData({ name: "", mobile: "", email: "", address: "", loyaltyPoints: 0 });
    setModalOpen(true);
  };

  const openEditModal = (c: Customer) => {
    setEditingCustomer(c);
    setFormData({
      name: c.name,
      mobile: c.mobile,
      email: c.email || "",
      address: c.address || "",
      loyaltyPoints: c.loyaltyPoints,
    });
    setModalOpen(true);
  };

  const viewHistory = async (c: Customer) => {
    setSelectedCustomer(c);
    startTransition(async () => {
      const history = await getCustomerOrderHistory(c.id);
      setOrderHistory(history);
      setHistoryOpen(true);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = editingCustomer
        ? await updateCustomer(editingCustomer.id, formData)
        : await createCustomer(formData);

      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(res?.message);
        setModalOpen(false);
        fetchCustomers();
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete customer "${name}"?`)) return;
    startTransition(async () => {
      const res = await deleteCustomer(id);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(res?.message);
        fetchCustomers();
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            <Users className="h-3.5 w-3.5 text-emerald-400" /> Module 2 &bull; Customer Directory
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Customer Management</h1>
          <p className="text-xs text-zinc-400">Track diner order history, lifetime spend, loyalty reward points, and addresses.</p>
        </div>

        <Button onClick={openCreateModal} className="purple-blue-gradient text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Add Customer
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-card p-4 rounded-xl border border-white/5 flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            value={query}
            onChange={handleSearch}
            placeholder="Search customer name, mobile, email..."
            className="pl-9 bg-zinc-900/60 border-white/10 text-xs text-white rounded-xl focus:border-purple-500"
          />
        </div>
        <div className="text-xs text-zinc-400">
          Total Registered Diners: <strong className="text-white font-extrabold">{total}</strong>
        </div>
      </div>

      {/* Customers Table */}
      <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/80 text-zinc-400 uppercase font-bold text-[10px] border-b border-white/5">
              <tr>
                <th className="p-4">Customer Name</th>
                <th className="p-4">Contact Info</th>
                <th className="p-4">Total Orders</th>
                <th className="p-4">Total Spending</th>
                <th className="p-4">Loyalty Points</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-zinc-300">
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500 italic">
                    No customers found. Click &quot;Add Customer&quot; to record new guests.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 font-semibold text-white">
                      <div>{c.name}</div>
                      {c.address && <span className="text-[10px] text-zinc-500 font-normal truncate block max-w-[200px]">{c.address}</span>}
                    </td>
                    <td className="p-4 text-zinc-400 space-y-0.5">
                      <div>{c.mobile}</div>
                      {c.email && <div className="text-[10px] text-zinc-500 truncate">{c.email}</div>}
                    </td>
                    <td className="p-4 font-bold text-white">
                      <span className="inline-flex items-center gap-1">
                        <ShoppingBag className="h-3.5 w-3.5 text-blue-400" /> {c.totalOrders}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-emerald-400">
                      ${c.totalSpending.toFixed(2)}
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/20 inline-flex items-center gap-1">
                        <Award className="h-3 w-3 text-amber-400" /> {c.loyaltyPoints} Pts
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-1">
                      <Button onClick={() => viewHistory(c)} variant="ghost" size="sm" className="h-8 px-2.5 text-purple-400 hover:text-purple-300 hover:bg-purple-500/10">
                        <History className="h-3.5 w-3.5 mr-1" /> History
                      </Button>
                      <Button onClick={() => openEditModal(c)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-400 hover:text-white">
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button onClick={() => handleDelete(c.id, c.name)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-400 hover:text-red-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Customer Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card w-full max-w-md p-6 rounded-2xl border border-white/10 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="text-base font-bold text-white">
                  {editingCustomer ? "Edit Customer" : "Add New Customer"}
                </h3>
                <button onClick={() => setModalOpen(false)} className="text-zinc-500 hover:text-white">&times;</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Customer Full Name</label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Sarah Connor"
                    className="bg-zinc-900 border-white/10 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Mobile Phone</label>
                    <Input
                      required
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Email Address</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="customer@email.com"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Delivery Address</label>
                  <Input
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Street address, Apt / Suite"
                    className="bg-zinc-900 border-white/10 text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-white/5 pt-4">
                  <Button type="button" onClick={() => setModalOpen(false)} variant="ghost" className="text-zinc-400">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending} className="purple-blue-gradient text-white">
                    {isPending ? "Saving..." : editingCustomer ? "Update Profile" : "Save Customer"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Order History Drawer */}
      <AnimatePresence>
        {historyOpen && selectedCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card w-full max-w-xl p-6 rounded-2xl border border-white/10 space-y-4 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white">{selectedCustomer.name}&apos;s Order History</h3>
                  <p className="text-xs text-zinc-400">Total Spent: ${selectedCustomer.totalSpending.toFixed(2)} &bull; {selectedCustomer.loyaltyPoints} Loyalty Points</p>
                </div>
                <button onClick={() => setHistoryOpen(false)} className="text-zinc-500 hover:text-white">&times;</button>
              </div>

              <div className="space-y-3">
                {orderHistory.length === 0 ? (
                  <div className="p-8 text-center text-xs text-zinc-500 italic">
                    No previous order records found for this customer.
                  </div>
                ) : (
                  orderHistory.map((ord) => (
                    <div key={ord.id} className="p-4 rounded-xl border border-white/5 bg-zinc-900/60 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-white">{ord.orderNumber} ({ord.orderType})</span>
                        <span className="font-bold text-emerald-400">${ord.totalAmount.toFixed(2)}</span>
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        Date: {new Date(ord.createdAt).toLocaleDateString()} &bull; Status: {ord.status} &bull; Payment: {ord.paymentStatus}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
