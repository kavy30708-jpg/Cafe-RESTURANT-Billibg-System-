"use client";

import React, { useState, useEffect, useTransition } from "react";
import { getBranches, createBranch, updateBranch, deleteBranch, toggleBranchStatus } from "@/lib/validations/actions/branch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch, Select, Dialog } from "@/components/ui/ui-helpers";
import { toast } from "sonner";
import { Plus, Search, MapPin, Phone, User, Edit2, Trash2, ArrowLeft, ArrowRight, Loader2, Sparkles, Building2, Check, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Branch {
  id: string;
  name: string;
  address?: string | null;
  phone?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  country?: string | null;
  isActive: boolean;
  managers: {
    id: string;
    fullName: string;
    email: string;
  }[];
}

interface ManagerOption {
  id: string;
  fullName: string;
  email: string;
}

interface BranchListProps {
  initialBranches: Branch[];
  initialTotal: number;
  managers: ManagerOption[];
}

export default function BranchList({ initialBranches, initialTotal, managers }: BranchListProps) {
  const [branches, setBranches] = useState<Branch[]>(initialBranches);
  const [total, setTotal] = useState(initialTotal);
  const [search, setSearch] = useState("");
  const [filterActive, setFilterActive] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt-desc");
  const [page, setPage] = useState(1);
  const limit = 5;

  const [isPending, startTransition] = useTransition();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

  const [formValues, setFormValues] = useState({
    name: "",
    address: "",
    phone: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    managerId: "",
  });

  const [submitting, setSubmitting] = useState(false);

  // Debounced search & pagination fetch
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      startTransition(async () => {
        const res = await getBranches(search, filterActive, page, limit, sortBy);
        setBranches(res.branches as any);
        setTotal(res.total);
      });
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, filterActive, page, sortBy]);

  const handleOpenCreate = () => {
    setSelectedBranch(null);
    setFormValues({
      name: "",
      address: "",
      phone: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      managerId: "",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (branch: Branch) => {
    setSelectedBranch(branch);
    setFormValues({
      name: branch.name,
      address: branch.address || "",
      phone: branch.phone || "",
      city: branch.city || "",
      state: branch.state || "",
      zipCode: branch.zipCode || "",
      country: branch.country || "",
      managerId: branch.managers[0]?.id || "",
    });
    setIsModalOpen(true);
  };

  const handleOpenDelete = (branch: Branch) => {
    setSelectedBranch(branch);
    setIsDeleteOpen(true);
  };

  const handleToggleStatus = async (branchId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    setBranches((prev) =>
      prev.map((b) => (b.id === branchId ? { ...b, isActive: newStatus } : b))
    );

    const res = await toggleBranchStatus(branchId, newStatus);
    if (res?.error) {
      toast.error(res.error);
      setBranches((prev) =>
        prev.map((b) => (b.id === branchId ? { ...b, isActive: currentStatus } : b))
      );
    } else {
      toast.success(res.message);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    let res;
    if (selectedBranch) {
      res = await updateBranch(selectedBranch.id, formValues);
    } else {
      res = await createBranch(formValues);
    }

    setSubmitting(false);
    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success(res.message || "Branch configuration saved.");
      setIsModalOpen(false);
      const updated = await getBranches(search, filterActive, page, limit, sortBy);
      setBranches(updated.branches as any);
      setTotal(updated.total);
    }
  };

  const handleDelete = async () => {
    if (!selectedBranch) return;
    setSubmitting(true);

    const res = await deleteBranch(selectedBranch.id);
    setSubmitting(false);
    setIsDeleteOpen(false);

    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success(res.message);
      const nextPage = page > 1 && branches.length === 1 ? page - 1 : page;
      setPage(nextPage);
      const updated = await getBranches(search, filterActive, nextPage, limit, sortBy);
      setBranches(updated.branches as any);
      setTotal(updated.total);
    }
  };

  const managerOptions = React.useMemo(() => [
    { value: "", label: "Unassigned Manager" },
    ...managers.map((m) => ({ value: m.id, label: `${m.fullName} (${m.email})` })),
  ], [managers]);

  const totalPages = Math.ceil(total / limit) || 1;

  const rowVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-6 w-6 text-purple-400" /> Branch Index
          </h1>
          <p className="text-sm text-zinc-400">Establish, configure, and assign management controls for physical outlets.</p>
        </div>
        <Button onClick={handleOpenCreate} className="purple-blue-gradient hover:opacity-95 text-white font-semibold flex items-center gap-1.5 self-start sm:self-auto px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/10">
          <Plus className="h-4.5 w-4.5" /> Establish Branch
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
        {/* Search */}
        <div className="flex items-center relative glass-input rounded-xl border border-white/5 bg-zinc-900/50">
          <Search className="absolute left-3.5 h-4 w-4 text-zinc-500" />
          <Input
            placeholder="Search branch name, city, address..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10 bg-transparent border-none text-white focus-visible:ring-0 focus-visible:ring-offset-0 placeholder-zinc-600 w-full text-xs h-10"
          />
        </div>

        {/* Status Filter */}
        <Select
          value={filterActive}
          onValueChange={(val) => {
            setFilterActive(val);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All Statuses" },
            { value: "true", label: "Active Outlets" },
            { value: "false", label: "Inactive Outlets" },
          ]}
        />

        {/* Sort Dropdown */}
        <Select
          value={sortBy}
          onValueChange={(val) => {
            setSortBy(val);
            setPage(1);
          }}
          options={[
            { value: "createdAt-desc", label: "Sort: Newest" },
            { value: "name-asc", label: "Sort: Name (A-Z)" },
            { value: "name-desc", label: "Sort: Name (Z-A)" },
            { value: "city-asc", label: "Sort: City (A-Z)" },
          ]}
        />
      </div>

      {/* Grid Container */}
      <div className="glass-card rounded-2xl border border-white/5 overflow-hidden shadow-2xl bg-zinc-950/20">
        {isPending && branches.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 text-purple-500 animate-spin" />
            <p className="text-xs text-zinc-500">Querying active branch registry...</p>
          </div>
        ) : branches.length === 0 ? (
          <div className="p-16 text-center space-y-4 flex flex-col items-center">
            <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-zinc-500 shadow-inner">
              <MapPin className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">No active outlets configured</h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
                No active locations linked. Configure your first outlet location to allocate menus and managers.
              </p>
            </div>
            <Button onClick={handleOpenCreate} variant="outline" size="sm" className="border-white/5 hover:bg-white/5 rounded-lg text-xs font-semibold">
              Add Location
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/5 text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Branch Outlet</th>
                  <th className="px-6 py-4">Address / Area</th>
                  <th className="px-6 py-4">Authorized Manager</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-zinc-300">
                {branches.map((branch) => (
                  <tr
                    key={branch.id}
                    className="hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="font-bold text-zinc-100 group-hover:text-white transition-colors">{branch.name}</div>
                      {branch.phone && (
                        <div className="text-[10px] text-zinc-500 flex items-center gap-1 mt-1 font-mono">
                          <Phone className="h-3 w-3 text-zinc-600" /> {branch.phone}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate">
                      <div className="flex items-center gap-1.5 text-zinc-400">
                        <MapPin className="h-3.5 w-3.5 text-purple-500 shrink-0" />
                        <span className="truncate text-zinc-300">
                          {branch.address ? (
                            <>
                              {branch.address}
                              {(branch.city || branch.state) && `, ${branch.city || branch.state}`}
                            </>
                          ) : (
                            <span className="text-zinc-600 italic">Address undefined</span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {branch.managers.length > 0 ? (
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center shadow-sm">
                            <Shield className="h-3.5 w-3.5" />
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-200">{branch.managers[0].fullName}</div>
                            <div className="text-[9px] text-zinc-500 font-mono mt-0.5">{branch.managers[0].email}</div>
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] bg-zinc-900 border border-white/5 text-zinc-500 px-2 py-0.5 rounded-full font-medium">
                          Unassigned
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Switch
                          checked={branch.isActive}
                          onCheckedChange={() => handleToggleStatus(branch.id, branch.isActive)}
                        />
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${
                          branch.isActive ? "text-emerald-400" : "text-zinc-500"
                        }`}>
                          {branch.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(branch)}
                          className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDelete(branch)}
                          className="h-8 w-8 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-white/5 flex items-center justify-between bg-white/5">
            <span className="text-[10px] text-zinc-500 font-medium">
              Showing page {page} of {totalPages} &bull; {total} outlets total
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="border-white/5 text-white hover:bg-white/5 disabled:opacity-30 rounded-lg text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="border-white/5 text-white hover:bg-white/5 disabled:opacity-30 rounded-lg text-xs"
              >
                Next <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Dialog */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedBranch ? "Configure Branch" : "Establish Branch"}
        description={selectedBranch ? "Modify attributes for this physical location." : "Enter parameters to create a new branch outlet."}
      >
        <form onSubmit={handleSave} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <Label htmlFor="branch-name" className="text-zinc-400 text-xs">Branch Name *</Label>
            <Input
              id="branch-name"
              placeholder="Downtown Corner Cafe"
              value={formValues.name}
              onChange={(e) => setFormValues((v) => ({ ...v, name: e.target.value }))}
              required
              className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="branch-phone" className="text-zinc-400 text-xs">Contact Phone</Label>
              <Input
                id="branch-phone"
                placeholder="e.g. +91 98765 43210"
                value={formValues.phone}
                onChange={(e) => setFormValues((v) => ({ ...v, phone: e.target.value }))}
                className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-zinc-400 text-xs">Assign Manager</Label>
              <Select
                value={formValues.managerId}
                onValueChange={(val) => setFormValues((v) => ({ ...v, managerId: val }))}
                options={managerOptions}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="branch-address" className="text-zinc-400 text-xs">Street Address</Label>
            <Input
              id="branch-address"
              placeholder="e.g. 101 S.G. Highway, Bodakdev"
              value={formValues.address}
              onChange={(e) => setFormValues((v) => ({ ...v, address: e.target.value }))}
              className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="branch-city" className="text-zinc-400 text-xs">City</Label>
              <Input
                id="branch-city"
                placeholder="Ahmedabad"
                value={formValues.city}
                onChange={(e) => setFormValues((v) => ({ ...v, city: e.target.value }))}
                className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="branch-state" className="text-zinc-400 text-xs">State</Label>
              <Input
                id="branch-state"
                placeholder="Gujarat"
                value={formValues.state}
                onChange={(e) => setFormValues((v) => ({ ...v, state: e.target.value }))}
                className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg text-xs"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="branch-zip" className="text-zinc-400 text-xs">Pincode</Label>
              <Input
                id="branch-zip"
                placeholder="380054"
                value={formValues.zipCode}
                onChange={(e) => setFormValues((v) => ({ ...v, zipCode: e.target.value }))}
                className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/5 mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white rounded-lg">
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="purple-blue-gradient text-white font-semibold rounded-lg px-5">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Outlet"
        description="This action is irreversible. Confirm outlet deletion."
      >
        <div className="space-y-4 text-left">
          <p className="text-xs text-zinc-400 leading-relaxed">
            Confirming will permanently remove branch <span className="font-bold text-white">&quot;{selectedBranch?.name}&quot;</span> from the index. Staff assignments and transactions for this outlet will be severed.
          </p>
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/5 mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsDeleteOpen(false)} className="text-zinc-400 hover:text-white rounded-lg">
              Cancel
            </Button>
            <Button type="button" onClick={handleDelete} disabled={submitting} className="bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg px-5">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Decommission Outlet"}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
