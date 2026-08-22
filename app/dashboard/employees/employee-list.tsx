"use client";

import React, { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserCheck, Plus, Search, Trash2, Edit, Star, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { createEmployee, updateEmployee, markAttendance, deleteEmployee, getEmployees } from "@/lib/validations/actions/employee";

interface Employee {
  id: string;
  fullName: string;
  email: string | null;
  phone: string;
  role: "MANAGER" | "CHEF" | "CASHIER" | "WAITER" | "CLEANER" | "STAFF";
  salary: number;
  status: boolean;
  hireDate: string | null;
  performanceScore: number;
  branch?: { id: string; name: string } | null;
  attendances?: any[];
  leaves?: any[];
}

interface EmployeeListProps {
  initialEmployees: Employee[];
  initialTotal: number;
  branches: { id: string; name: string }[];
}

export default function EmployeeList({ initialEmployees, branches }: EmployeeListProps) {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "STAFF" as any,
    salary: 3000,
    status: true,
    hireDate: new Date().toISOString().split("T")[0],
    performanceScore: 5.0,
    branchId: "",
  });

  const fetchEmployees = (newQuery = query, newRole = roleFilter, newPage = page) => {
    startTransition(async () => {
      const res = await getEmployees(newQuery, newRole, "all", newPage, 10);
      setEmployees(res.employees as any);
    });
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setPage(1);
    fetchEmployees(val, roleFilter, 1);
  };

  const openCreateModal = () => {
    setEditingEmployee(null);
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      role: "STAFF",
      salary: 3000,
      status: true,
      hireDate: new Date().toISOString().split("T")[0],
      performanceScore: 5.0,
      branchId: branches[0]?.id || "",
    });
    setModalOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormData({
      fullName: emp.fullName,
      email: emp.email || "",
      phone: emp.phone,
      role: emp.role,
      salary: emp.salary,
      status: emp.status,
      hireDate: emp.hireDate || "",
      performanceScore: emp.performanceScore,
      branchId: emp.branch?.id || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        ...formData,
        salary: Number(formData.salary),
        performanceScore: Number(formData.performanceScore),
      };

      const res = editingEmployee
        ? await updateEmployee(editingEmployee.id, payload)
        : await createEmployee(payload);

      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        setModalOpen(false);
        fetchEmployees();
      }
    });
  };

  const handleClockIn = async (empId: string) => {
    startTransition(async () => {
      const res = await markAttendance(empId, "PRESENT");
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        fetchEmployees();
      }
    });
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete employee "${name}"?`)) return;
    startTransition(async () => {
      const res = await deleteEmployee(id);
      if (res?.error) toast.error(res.error);
      else {
        toast.success(res?.message);
        fetchEmployees();
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" /> Module 2 &bull; Staff Management
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Employee Management</h1>
          <p className="text-xs text-zinc-400">Staff roster, attendance clock-ins, roles, payroll salaries, and performance reviews.</p>
        </div>

        <Button onClick={openCreateModal} className="purple-blue-gradient text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-lg shrink-0">
          <Plus className="mr-1.5 h-4 w-4" /> Add Employee
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card p-4 rounded-xl border border-white/5">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <Input
            value={query}
            onChange={handleSearch}
            placeholder="Search staff name, phone, role..."
            className="pl-9 bg-zinc-900/60 border-white/10 text-xs text-white rounded-xl focus:border-purple-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {["all", "MANAGER", "CHEF", "CASHIER", "WAITER", "CLEANER", "STAFF"].map((st) => (
            <button
              key={st}
              onClick={() => { setRoleFilter(st); setPage(1); fetchEmployees(query, st, 1); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                roleFilter === st ? "bg-purple-500 text-white" : "bg-white/5 text-zinc-400 hover:text-white"
              }`}
            >
              {st === "all" ? "All Staff" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Employee Roster Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {employees.length === 0 ? (
          <div className="col-span-full glass-card p-8 text-center text-xs text-zinc-500 italic rounded-2xl border border-white/5">
            No employees registered. Click &quot;Add Employee&quot; to build your restaurant team roster.
          </div>
        ) : (
          employees.map((emp) => (
            <div key={emp.id} className="glass-card p-5 rounded-2xl border border-white/5 hover:border-purple-500/20 transition-all flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-sm text-white">{emp.fullName}</h3>
                    <p className="text-xs text-purple-400 font-semibold mt-0.5">{emp.role}</p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-300 border border-amber-500/20 inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-amber-400" /> {emp.performanceScore.toFixed(1)} Rating
                  </span>
                </div>

                <div className="space-y-1 text-xs text-zinc-400 border-t border-white/5 pt-3">
                  <div>Phone: <strong className="text-zinc-200">{emp.phone}</strong></div>
                  {emp.email && <div className="truncate">Email: <span className="text-zinc-300">{emp.email}</span></div>}
                  <div className="flex items-center justify-between pt-1 text-emerald-400 font-bold">
                    <span>Monthly Salary:</span>
                    <span>${emp.salary.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Attendance & Actions */}
              <div className="flex items-center justify-between border-t border-white/5 pt-3">
                <Button onClick={() => handleClockIn(emp.id)} size="sm" variant="outline" className="bg-zinc-900 border-white/10 text-xs text-white hover:bg-emerald-500/20 hover:text-emerald-300 h-8">
                  <Clock className="h-3.5 w-3.5 mr-1" /> Mark Present Today
                </Button>
                <div className="flex items-center gap-1">
                  <Button onClick={() => openEditModal(emp)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-400 hover:text-white">
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <Button onClick={() => handleDelete(emp.id, emp.fullName)} variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-400 hover:text-red-400">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Employee Modal */}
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
                  {editingEmployee ? "Edit Employee Profile" : "Register Employee"}
                </h3>
                <button onClick={() => setModalOpen(false)} className="text-zinc-500 hover:text-white">&times;</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="text-zinc-400 font-bold block mb-1">Full Name</label>
                  <Input
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Gordon Ramsay"
                    className="bg-zinc-900 border-white/10 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Role</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                      className="w-full p-2.5 rounded-xl bg-zinc-900 border border-white/10 text-white text-xs font-semibold"
                    >
                      <option value="MANAGER">MANAGER</option>
                      <option value="CHEF">CHEF</option>
                      <option value="CASHIER">CASHIER</option>
                      <option value="WAITER">WAITER</option>
                      <option value="CLEANER">CLEANER</option>
                      <option value="STAFF">STAFF</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Monthly Salary ($)</label>
                    <Input
                      type="number"
                      required
                      value={formData.salary}
                      onChange={(e) => setFormData({ ...formData, salary: Number(e.target.value) })}
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Phone Number</label>
                    <Input
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-zinc-400 font-bold block mb-1">Email</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="staff@restromind.cafe"
                      className="bg-zinc-900 border-white/10 text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t border-white/5 pt-4">
                  <Button type="button" onClick={() => setModalOpen(false)} variant="ghost" className="text-zinc-400">Cancel</Button>
                  <Button type="submit" disabled={isPending} className="purple-blue-gradient text-white">
                    {isPending ? "Saving..." : editingEmployee ? "Update Employee" : "Save Employee"}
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
