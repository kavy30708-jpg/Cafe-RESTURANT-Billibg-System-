"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Plus, Search, Trash2, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createReservation, updateReservationStatus, deleteReservation, getReservations } from "@/lib/validations/actions/reservation";

interface Reservation {
  id: string;
  customerName: string;
  customerMobile: string;
  customerEmail: string | null;
  persons: number;
  date: string;
  time: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
  notes: string | null;
  table?: { id: string; tableNumber: string; name: string | null } | null;
}

interface ReservationListProps {
  initialReservations: Reservation[];
  initialTotal: number;
  pendingCount: number;
  tables: { id: string; tableNumber: string; name: string | null }[];
}

export default function ReservationList({
  initialReservations,
  tables,
}: ReservationListProps) {
  const [reservations, setReservations] = useState<Reservation[]>(initialReservations);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    customerName: "",
    customerMobile: "",
    customerEmail: "",
    persons: 2,
    date: new Date().toISOString().split("T")[0],
    time: "19:00",
    tableId: "",
    notes: "",
    status: "CONFIRMED" as any,
  });

  const fetchReservations = (newQuery = query, newStatus = statusFilter, newPage = page) => {
    startTransition(async () => {
      const res = await getReservations(newQuery, newStatus, newPage, 10);
      setReservations(res.reservations as any);
    });
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setPage(1);
    fetchReservations(val, statusFilter, 1);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createReservation({
        ...formData,
        persons: Number(formData.persons),
      });

      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        setModalOpen(false);
        fetchReservations();
      }
    });
  };

  const handleStatusChange = async (id: string, status: any) => {
    startTransition(async () => {
      const res = await updateReservationStatus(id, status);
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        fetchReservations();
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Cancel reservation for "${name}"?`)) return;
    startTransition(async () => {
      const res = await deleteReservation(id);
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        fetchReservations();
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20">
            <Calendar className="h-3.5 w-3.5 text-purple-400" /> Module 2 &bull; Table Booking
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Reservation System</h1>
          <p className="text-xs text-zinc-400">Manage table bookings, guest counts, reservation dates, and seating assignments.</p>
        </div>

        <Button onClick={() => setModalOpen(true)} className="purple-blue-gradient text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Book Reservation
        </Button>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card p-4 rounded-xl border border-white/5">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            value={query}
            onChange={handleSearch}
            placeholder="Search guest name, phone, email..."
            className="pl-9 bg-zinc-900/60 border-white/10 text-xs text-white rounded-xl focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {["all", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map((st) => (
            <button
              key={st}
              onClick={() => { setStatusFilter(st); setPage(1); fetchReservations(query, st, 1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === st ? "bg-purple-500 text-white" : "bg-white/5 text-zinc-400 hover:text-white"
              }`}
            >
              {st === "all" ? "All Bookings" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Reservations Table */}
      <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/80 text-zinc-400 uppercase font-bold text-[10px] border-b border-white/5">
              <tr>
                <th className="p-4">Guest Name</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Party Size</th>
                <th className="p-4">Date & Time</th>
                <th className="p-4">Table</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-zinc-300">
              {reservations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-500 italic">
                    No reservations registered. Click &quot;Book Reservation&quot; to log a table schedule.
                  </td>
                </tr>
              ) : (
                reservations.map((r) => (
                  <tr key={r.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 font-semibold text-white">
                      <div>{r.customerName}</div>
                      {r.notes && <span className="text-[10px] text-zinc-500 font-normal italic">{r.notes}</span>}
                    </td>
                    <td className="p-4 text-zinc-400">
                      <div>{r.customerMobile}</div>
                      {r.customerEmail && <div className="text-[10px] text-zinc-500 truncate">{r.customerEmail}</div>}
                    </td>
                    <td className="p-4 font-bold text-white">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-purple-400" /> {r.persons} Guests
                      </span>
                    </td>
                    <td className="p-4 font-medium text-zinc-200">
                      <div>{r.date}</div>
                      <div className="text-[10px] text-zinc-500">{r.time}</div>
                    </td>
                    <td className="p-4 text-zinc-300 font-semibold">
                      {r.table ? (r.table.name || r.table.tableNumber) : "Unassigned"}
                    </td>
                    <td className="p-4">
                      <select
                        value={r.status}
                        onChange={(e) => handleStatusChange(r.id, e.target.value)}
                        className="p-1.5 rounded-xl bg-zinc-900 border border-white/10 text-white text-[10px] font-bold uppercase"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <Button onClick={() => handleDelete(r.id, r.customerName)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-400 hover:text-red-400">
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

      {/* Book Reservation Modal */}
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
                <h3 className="text-base font-bold text-white">Book Table Reservation</h3>
                <button onClick={() => setModalOpen(false)} className="text-zinc-500 hover:text-white">&times;</button>
              </div>

              <form onSubmit={handleCreate} className="space-y-3 text-xs">
                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Guest Full Name</label>
                  <Input
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    placeholder="e.g. Diana Prince"
                    className="bg-zinc-900 border-white/10 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Mobile Phone</label>
                    <Input
                      required
                      value={formData.customerMobile}
                      onChange={(e) => setFormData({ ...formData, customerMobile: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Party Size (Persons)</label>
                    <Input
                      type="number"
                      required
                      min={1}
                      value={formData.persons}
                      onChange={(e) => setFormData({ ...formData, persons: Number(e.target.value) })}
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Reservation Date</label>
                    <Input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Reservation Time</label>
                    <Input
                      type="time"
                      required
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Assign Table (Optional)</label>
                  <select
                    value={formData.tableId}
                    onChange={(e) => setFormData({ ...formData, tableId: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs"
                  >
                    <option value="">Unassigned</option>
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>{t.name || t.tableNumber}</option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 border-t border-white/5 pt-4">
                  <Button type="button" onClick={() => setModalOpen(false)} variant="ghost" className="text-zinc-400">Cancel</Button>
                  <Button type="submit" disabled={isPending} className="purple-blue-gradient text-white">
                    {isPending ? "Booking..." : "Confirm Reservation"}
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
