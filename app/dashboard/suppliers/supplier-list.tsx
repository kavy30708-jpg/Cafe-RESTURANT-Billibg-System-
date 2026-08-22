"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Trash2, Edit, Truck, Phone, Mail, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createSupplier, updateSupplier, deleteSupplier, getSuppliers } from "@/lib/validations/actions/supplier";

interface Supplier {
  id: string;
  name: string;
  company: string;
  mobile: string;
  email: string | null;
  gstNumber: string | null;
  address: string | null;
  city: string | null;
  status: string;
  _count?: { inventoryItems: number };
}

interface SupplierListProps {
  initialSuppliers: Supplier[];
  initialTotal: number;
}

export default function SupplierList({ initialSuppliers, initialTotal }: SupplierListProps) {
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [total, setTotal] = useState(initialTotal);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    company: "",
    mobile: "",
    email: "",
    gstNumber: "",
    address: "",
    city: "",
    status: "ACTIVE",
  });

  const fetchSuppliers = (newQuery = query, newStatus = statusFilter, newPage = page) => {
    startTransition(async () => {
      const res = await getSuppliers(newQuery, newStatus, newPage, 10);
      setSuppliers(res.suppliers as any);
      setTotal(res.total);
    });
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setPage(1);
    fetchSuppliers(val, statusFilter, 1);
  };

  const openCreateModal = () => {
    setEditingSupplier(null);
    setFormData({
      name: "",
      company: "",
      mobile: "",
      email: "",
      gstNumber: "",
      address: "",
      city: "",
      status: "ACTIVE",
    });
    setModalOpen(true);
  };

  const openEditModal = (sup: Supplier) => {
    setEditingSupplier(sup);
    setFormData({
      name: sup.name,
      company: sup.company,
      mobile: sup.mobile,
      email: sup.email || "",
      gstNumber: sup.gstNumber || "",
      address: sup.address || "",
      city: sup.city || "",
      status: sup.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = editingSupplier
        ? await updateSupplier(editingSupplier.id, formData)
        : await createSupplier(formData);

      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(res?.message);
        setModalOpen(false);
        fetchSuppliers();
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete supplier "${name}"?`)) return;
    startTransition(async () => {
      const res = await deleteSupplier(id);
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(res?.message);
        fetchSuppliers();
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            <Truck className="h-3.5 w-3.5 text-indigo-400" /> Module 2 &bull; Vendor Network
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Supplier Management</h1>
          <p className="text-xs text-zinc-400">Maintain contact info, companies, GST compliance, and active vendor contracts.</p>
        </div>

        <Button onClick={openCreateModal} className="purple-blue-gradient text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Add Supplier
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card p-4 rounded-xl border border-white/5">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            value={query}
            onChange={handleSearch}
            placeholder="Search vendor name, company, mobile..."
            className="pl-9 bg-zinc-900/60 border-white/10 text-xs text-white rounded-xl focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {["all", "ACTIVE", "INACTIVE"].map((st) => (
            <button
              key={st}
              onClick={() => { setStatusFilter(st); setPage(1); fetchSuppliers(query, st, 1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                statusFilter === st ? "bg-purple-500 text-white" : "bg-white/5 text-zinc-400 hover:text-white"
              }`}
            >
              {st === "all" ? "All Vendors" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.length === 0 ? (
          <div className="col-span-full glass-card p-8 text-center text-xs text-zinc-500 italic rounded-2xl border border-white/5">
            No suppliers found. Click &quot;Add Supplier&quot; to register your vendor network.
          </div>
        ) : (
          suppliers.map((sup) => (
            <div key={sup.id} className="glass-card p-5 rounded-2xl border border-white/5 hover:border-purple-500/20 transition-all flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-sm text-white">{sup.company}</h3>
                    <p className="text-xs text-purple-400 font-semibold mt-0.5">{sup.name}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                    sup.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-zinc-800 text-zinc-500"
                  }`}>
                    {sup.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-zinc-400 border-t border-white/5 pt-3">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                    <span>{sup.mobile}</span>
                  </div>
                  {sup.email && (
                    <div className="flex items-center gap-2 truncate">
                      <Mail className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                      <span className="truncate">{sup.email}</span>
                    </div>
                  )}
                  {sup.city && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                      <span>{sup.city} {sup.address ? `- ${sup.address}` : ""}</span>
                    </div>
                  )}
                  {sup.gstNumber && (
                    <div className="text-[10px] text-zinc-500 font-mono pt-1">
                      GST: {sup.gstNumber}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                <span className="text-[10px] text-zinc-500">
                  {sup._count?.inventoryItems || 0} Products Supplied
                </span>
                <div className="flex items-center gap-1">
                  <Button onClick={() => openEditModal(sup)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-400 hover:text-white">
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <Button onClick={() => handleDelete(sup.id, sup.company)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-400 hover:text-red-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Supplier Modal */}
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
                  {editingSupplier ? "Edit Supplier" : "Add New Supplier"}
                </h3>
                <button onClick={() => setModalOpen(false)} className="text-zinc-500 hover:text-white">&times;</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Company Name</label>
                  <Input
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. Fresh Organic Farms Ltd"
                    className="bg-zinc-900 border-white/10 text-white"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Contact Person Name</label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Arthur Pendelton"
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
                      placeholder="vendor@company.com"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">GST Number</label>
                    <Input
                      value={formData.gstNumber}
                      onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                      placeholder="29AAAAA0000A1Z5"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">City</label>
                    <Input
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="New York"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-white/5 pt-4">
                  <Button type="button" onClick={() => setModalOpen(false)} variant="ghost" className="text-zinc-400">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending} className="purple-blue-gradient text-white">
                    {isPending ? "Saving..." : editingSupplier ? "Update Supplier" : "Register Supplier"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
