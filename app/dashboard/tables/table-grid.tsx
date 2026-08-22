"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LayoutGrid, Plus, QrCode, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createTable, updateTable, updateTableStatus, deleteTable, getTables } from "@/lib/validations/actions/table";

interface Table {
  id: string;
  tableNumber: string;
  name: string | null;
  capacity: number;
  qrCode: string | null;
  status: "AVAILABLE" | "OCCUPIED" | "RESERVED" | "CLEANING";
  branchId: string | null;
  branch?: { id: string; name: string } | null;
}

interface TableGridProps {
  initialTables: Table[];
  branches: { id: string; name: string }[];
}

export default function TableGrid({ initialTables, branches }: TableGridProps) {
  const [tables, setTables] = useState<Table[]>(initialTables);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isPending, startTransition] = useTransition();

  const [modalOpen, setModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [activeQrTable, setActiveQrTable] = useState<Table | null>(null);
  const [editingTable, setEditingTable] = useState<Table | null>(null);

  const [formData, setFormData] = useState({
    tableNumber: "",
    name: "",
    capacity: 4,
    branchId: "",
    status: "AVAILABLE" as any,
  });

  const fetchTables = (status = statusFilter) => {
    startTransition(async () => {
      const res = await getTables(status);
      setTables(res as any);
    });
  };

  const openCreateModal = () => {
    setEditingTable(null);
    setFormData({ tableNumber: `T-0${tables.length + 1}`, name: `Table ${tables.length + 1}`, capacity: 4, branchId: branches[0]?.id || "", status: "AVAILABLE" });
    setModalOpen(true);
  };

  const openEditModal = (t: Table) => {
    setEditingTable(t);
    setFormData({
      tableNumber: t.tableNumber,
      name: t.name || "",
      capacity: t.capacity,
      branchId: t.branchId || "",
      status: t.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const payload = { ...formData, capacity: Number(formData.capacity) };
      const res = editingTable
        ? await updateTable(editingTable.id, payload)
        : await createTable(payload);

      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        setModalOpen(false);
        fetchTables();
      }
    });
  };

  const handleStatusChange = async (id: string, status: any) => {
    startTransition(async () => {
      const res = await updateTableStatus(id, status);
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        fetchTables();
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete table "${name}"?`)) return;
    startTransition(async () => {
      const res = await deleteTable(id);
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        fetchTables();
      }
    });
  };

  const getStatusStyle = (st: string) => {
    switch (st) {
      case "AVAILABLE":
        return { color: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400", label: "Available" };
      case "OCCUPIED":
        return { color: "border-red-500/30 bg-red-500/5 text-red-400", label: "Occupied" };
      case "RESERVED":
        return { color: "border-indigo-500/30 bg-indigo-500/5 text-indigo-400", label: "Reserved" };
      case "CLEANING":
        return { color: "border-amber-500/30 bg-amber-500/5 text-amber-400", label: "Cleaning" };
      default:
        return { color: "border-zinc-800 bg-zinc-900 text-zinc-400", label: st };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            <LayoutGrid className="h-3.5 w-3.5 text-indigo-400" /> Module 2 &bull; Floor Layout
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Table Management</h1>
          <p className="text-xs text-zinc-400">Manage seating capacity, real-time table status matrix, and contactless QR code menus.</p>
        </div>

        <Button onClick={openCreateModal} className="purple-blue-gradient text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Add Table
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 glass-card p-4 rounded-xl border border-white/5 overflow-x-auto">
        {["all", "AVAILABLE", "OCCUPIED", "RESERVED", "CLEANING"].map((st) => (
          <button
            key={st}
            onClick={() => { setStatusFilter(st); fetchTables(st); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              statusFilter === st ? "bg-purple-500 text-white" : "bg-white/5 text-zinc-400 hover:text-white"
            }`}
          >
            {st === "all" ? "All Tables" : st}
          </button>
        ))}
      </div>

      {/* Table Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {tables.length === 0 ? (
          <div className="col-span-full glass-card p-8 text-center text-xs text-zinc-500 italic rounded-2xl border border-white/5">
            No dining tables registered. Click &quot;Add Table&quot; to set up your floor matrix.
          </div>
        ) : (
          tables.map((t) => {
            const stStyle = getStatusStyle(t.status);
            return (
              <div key={t.id} className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${stStyle.color}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-black text-base text-white">{t.tableNumber}</h3>
                    <p className="text-[10px] text-zinc-400 font-semibold">{t.name || `Table ${t.tableNumber}`}</p>
                  </div>
                  <Button onClick={() => { setActiveQrTable(t); setQrModalOpen(true); }} variant="ghost" size="sm" className="h-7 w-7 p-0 text-zinc-400 hover:text-white">
                    <QrCode className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 text-zinc-300 font-medium">
                    <Users className="h-3.5 w-3.5 text-zinc-400" /> {t.capacity} Seats
                  </div>
                </div>

                {/* Status Switcher */}
                <div className="space-y-2 border-t border-white/10 pt-2">
                  <select
                    value={t.status}
                    onChange={(e) => handleStatusChange(t.id, e.target.value)}
                    className="w-full p-1.5 rounded-xl bg-zinc-955/80 border border-white/10 text-white text-[10px] font-extrabold uppercase"
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="OCCUPIED">OCCUPIED</option>
                    <option value="RESERVED">RESERVED</option>
                    <option value="CLEANING">CLEANING</option>
                  </select>

                  <div className="flex items-center justify-between text-[10px] text-zinc-400 pt-1">
                    <button onClick={() => openEditModal(t)} className="hover:text-white font-bold">Edit</button>
                    <button onClick={() => handleDelete(t.id, t.name || t.tableNumber)} className="hover:text-red-400 font-bold">Delete</button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* QR Code Modal */}
      <AnimatePresence>
        {qrModalOpen && activeQrTable && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card w-full max-w-sm p-6 rounded-2xl border border-white/10 text-center space-y-4"
            >
              <h3 className="text-base font-bold text-white">Digital Menu QR Code</h3>
              <p className="text-xs text-zinc-400">{activeQrTable.name || activeQrTable.tableNumber} - {activeQrTable.capacity} Seater</p>

              <div className="p-4 bg-white rounded-2xl border inline-block shadow-xl">
                <QrCode className="h-40 w-40 text-black mx-auto" />
              </div>

              <div className="text-[10px] text-purple-400 font-mono break-all bg-zinc-900 p-2 rounded-xl border border-white/5">
                {activeQrTable.qrCode || `https://restromind.ai/dinein?table=${activeQrTable.tableNumber}`}
              </div>

              <Button onClick={() => setQrModalOpen(false)} variant="ghost" className="w-full text-zinc-400 text-xs">
                Close Viewer
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add / Edit Table Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card w-full max-w-sm p-6 rounded-2xl border border-white/10 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <h3 className="text-base font-bold text-white">
                  {editingTable ? "Edit Table" : "Add New Table"}
                </h3>
                <button onClick={() => setModalOpen(false)} className="text-zinc-500 hover:text-white">&times;</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Table Number Code</label>
                  <Input
                    required
                    value={formData.tableNumber}
                    onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                    placeholder="e.g. T-01, VIP-1"
                    className="bg-zinc-900 border-white/10 text-white"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Display Name</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Window Booth 1"
                    className="bg-zinc-900 border-white/10 text-white"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Seating Capacity</label>
                  <Input
                    type="number"
                    required
                    min={1}
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                    className="bg-zinc-900 border-white/10 text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 border-t border-white/5 pt-4">
                  <Button type="button" onClick={() => setModalOpen(false)} variant="ghost" className="text-zinc-400">Cancel</Button>
                  <Button type="submit" disabled={isPending} className="purple-blue-gradient text-white">
                    {isPending ? "Saving..." : editingTable ? "Update Table" : "Save Table"}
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
