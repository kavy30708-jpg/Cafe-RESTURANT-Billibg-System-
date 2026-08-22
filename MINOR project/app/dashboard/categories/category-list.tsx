"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  deleteAllCategoriesAction,
  toggleCategoryStatus,
} from "@/lib/validations/actions/category";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch, Dialog, Select } from "@/components/ui/ui-helpers";
import { toast } from "sonner";
import { Plus, Search, Edit2, Trash2, Tag, Loader2, Upload, AlertCircle, FileText, Sparkles, ArrowLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Category {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
}

interface CategoryListProps {
  initialCategories: Category[];
  initialTotal: number;
}

export default function CategoryList({ initialCategories, initialTotal }: CategoryListProps) {
  const [categories, setCategories] = useState<Category[]>(
    Array.isArray(initialCategories) ? initialCategories : []
  );
  const [total, setTotal] = useState(initialTotal || 0);
  const [search, setSearch] = useState("");
  const [filterActive, setFilterActive] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt-desc");
  const [page, setPage] = useState(1);
  const limit = 8;

  const [isPending, startTransition] = useTransition();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const [formValues, setFormValues] = useState({
    name: "",
    description: "",
    imageUrl: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Helper to ensure categories state is strictly maintained as an array
  const safeSetCategoriesResponse = (res: any) => {
    if (Array.isArray(res?.categories)) {
      setCategories(res.categories);
      setTotal(res.total || 0);
    } else if (Array.isArray(res)) {
      setCategories(res);
    } else {
      console.warn("Categories response is not an array:", res);
      setCategories([]);
    }
  };

  // One-click direct delete for single category (no modal confirmation)
  const handleDirectDeleteCategory = async (category: Category) => {
    setCategories((prev) => (Array.isArray(prev) ? prev.filter((c) => c.id !== category.id) : []));
    setTotal((t) => Math.max(0, t - 1));
    toast.success("Category deleted successfully.");

    const res = await deleteCategory(category.id);
    if (res?.error) {
      toast.error(res.error);
      const updated = await getCategories(search, filterActive, page, limit, sortBy);
      safeSetCategoriesResponse(updated);
    }
  };

  // One-click direct delete for ALL categories belonging to current restaurant
  const handleDeleteAllCategories = async () => {
    setCategories([]);
    setTotal(0);
    toast.success("All categories deleted successfully.");

    const res = await deleteAllCategoriesAction();
    if (res?.error) {
      toast.error(res.error);
      const updated = await getCategories(search, filterActive, page, limit, sortBy);
      safeSetCategoriesResponse(updated);
    }
  };

  // Debounced search
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      startTransition(async () => {
        const res = await getCategories(search, filterActive, page, limit, sortBy);
        safeSetCategoriesResponse(res);
      });
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, filterActive, page, sortBy]);

  const handleOpenCreate = () => {
    setSelectedCategory(null);
    setFormValues({ name: "", description: "", imageUrl: "" });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (category: Category) => {
    setSelectedCategory(category);
    setFormValues({
      name: category.name,
      description: category.description || "",
      imageUrl: category.imageUrl || "",
    });
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    setCategories((prev) =>
      Array.isArray(prev) ? prev.map((c) => (c.id === id ? { ...c, isActive: newStatus } : c)) : []
    );

    const res = await toggleCategoryStatus(id, newStatus);
    if (res?.error) {
      toast.error(res.error);
      setCategories((prev) =>
        Array.isArray(prev) ? prev.map((c) => (c.id === id ? { ...c, isActive: currentStatus } : c)) : []
      );
    } else {
      toast.success(res.message);
    }
  };

  const simulateImageUpload = () => {
    setUploading(true);
    setTimeout(() => {
      const images: Record<string, string> = {
        punjabi: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=300&auto=format&fit=crop&q=60",
        gujarati: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=300&auto=format&fit=crop&q=60",
        south: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=300&auto=format&fit=crop&q=60",
        chinese: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300&auto=format&fit=crop&q=60",
        fast: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&auto=format&fit=crop&q=60",
        beverage: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=300&auto=format&fit=crop&q=60",
        dessert: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&auto=format&fit=crop&q=60",
      };

      const nameLower = formValues.name.toLowerCase();
      let selectedImage = "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=300&auto=format&fit=crop&q=60";

      for (const key in images) {
        if (nameLower.includes(key)) {
          selectedImage = images[key];
          break;
        }
      }

      setFormValues((prev) => ({ ...prev, imageUrl: selectedImage }));
      setUploading(false);
      toast.success("Indian category image matched.");
    }, 1200);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    let res;
    if (selectedCategory) {
      res = await updateCategory(selectedCategory.id, formValues);
    } else {
      res = await createCategory(formValues);
    }

    setSubmitting(false);
    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success(res.message);
      setIsModalOpen(false);
      const updated = await getCategories(search, filterActive, page, limit, sortBy);
      safeSetCategoriesResponse(updated);
    }
  };

  const listVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.96 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-white">
            <Tag className="h-6 w-6 text-emerald-400" /> Menu Categories
          </h1>
          <p className="text-sm text-zinc-400">Classify menu assets (e.g. Starters, Main, Cocktails) for fast ordering.</p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {categories.length > 0 && (
            <Button
              onClick={handleDeleteAllCategories}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-semibold flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition-all text-xs"
            >
              <Trash2 className="h-4 w-4 text-red-400" /> Delete All Categories
            </Button>
          )}
          <Button onClick={handleOpenCreate} className="emerald-gold-gradient hover:opacity-95 text-white font-bold flex items-center gap-1.5 px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-900/30">
            <Plus className="h-4.5 w-4.5" /> Add Category
          </Button>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
        {/* Search */}
        <div className="flex items-center relative glass-input rounded-xl border border-white/10 bg-zinc-900/50">
          <Search className="absolute left-3.5 h-4 w-4 text-zinc-500" />
          <Input
            placeholder="Search categories..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10 bg-transparent border-none text-white focus-visible:ring-0 focus-visible:ring-offset-0 placeholder-zinc-500 w-full text-xs h-10"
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
            { value: "true", label: "Active Categories" },
            { value: "false", label: "Inactive Categories" },
          ]}
        />

        {/* Sort Filter */}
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
          ]}
        />
      </div>

      {/* Category Grid */}
      {isPending && (!Array.isArray(categories) || categories.length === 0) ? (
        <div className="p-16 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-8 w-8 text-emerald-400 animate-spin" />
          <p className="text-xs text-zinc-400">Querying menu categories...</p>
        </div>
      ) : !Array.isArray(categories) || categories.length === 0 ? (
        <div className="glass-card rounded-2xl border border-white/5 p-16 text-center space-y-4 flex flex-col items-center">
          <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-zinc-500 shadow-inner">
            <Tag className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">No active divisions found</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
              Food items require category classification. Set up folders like Pizza, Desserts, or Mocktails first.
            </p>
          </div>
          <Button onClick={handleOpenCreate} variant="outline" size="sm" className="border-white/5 hover:bg-white/5 rounded-lg text-xs font-semibold">
            Establish First Category
          </Button>
        </div>
      ) : (
        <motion.div
          variants={listVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {Array.isArray(categories) &&
              categories.map((category) => (
              <motion.div
                key={category.id}
                variants={cardVariants}
                className="glass-card border border-white/5 rounded-2xl overflow-hidden flex flex-col h-full relative group glow-card"
              >
                {/* Photo Header */}
                <div className="h-36 w-full bg-zinc-950 border-b border-white/5 relative overflow-hidden">
                  {category.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={category.imageUrl} alt={category.name} className="object-cover h-full w-full group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-zinc-700">
                      <Tag className="h-10 w-10" />
                    </div>
                  )}

                  {/* Top Status */}
                  <span className={`absolute top-3 right-3 text-[9px] px-2 py-0.5 rounded-full font-bold border tracking-wider uppercase ${
                    category.isActive 
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                      : "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                  }`}>
                    {category.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Details Body */}
                <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-zinc-100 group-hover:text-white transition-colors">{category.name}</h3>
                    <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                      {category.description || <span className="italic text-zinc-600">No description provided.</span>}
                    </p>
                  </div>

                  {/* Actions Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div className="flex items-center gap-1.5">
                      <Switch
                        checked={category.isActive}
                        onCheckedChange={() => handleToggleStatus(category.id, category.isActive)}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEdit(category)}
                        className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDirectDeleteCategory(category)}
                        className="h-8 px-2.5 text-xs text-red-400 hover:text-white hover:bg-red-500/20 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-1 font-bold transition-all"
                        title="One-click delete category"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Pagination */}
      {(() => {
        const totalPages = Math.ceil(total / limit) || 1;
        if (totalPages <= 1) return null;
        return (
          <div className="glass-card rounded-2xl border border-white/5 px-6 py-4 flex items-center justify-between bg-zinc-950/20 mt-6">
            <span className="text-[10px] text-zinc-500 font-medium">
              Showing page {page} of {totalPages} &bull; {total} categories total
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
        );
      })()}

      {/* Add / Edit Dialog */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedCategory ? "Configure Category" : "Add Menu Category"}
        description={selectedCategory ? "Modify settings for the selected category." : "Insert metadata to generate a new category shelf."}
      >
        <form onSubmit={handleSave} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <Label htmlFor="cat-name" className="text-zinc-400 text-xs">Category Name *</Label>
            <Input
              id="cat-name"
              placeholder="e.g. Gourmet Pizza"
              value={formValues.name}
              onChange={(e) => setFormValues((v) => ({ ...v, name: e.target.value }))}
              required
              className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat-desc" className="text-zinc-400 text-xs">Description</Label>
            <Input
              id="cat-desc"
              placeholder="e.g. Traditional oven pizzas with hand-tossed flour crusts"
              value={formValues.description}
              onChange={(e) => setFormValues((v) => ({ ...v, description: e.target.value }))}
              className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-400 text-xs">Category Image</Label>
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 bg-zinc-900 rounded-xl border border-white/5 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                {formValues.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={formValues.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <Tag className="h-5 w-5 text-zinc-700" />
                )}
              </div>
              <div className="flex-grow flex items-center gap-2">
                <Input
                  placeholder="Paste URL or auto match from library"
                  value={formValues.imageUrl}
                  onChange={(e) => setFormValues((v) => ({ ...v, imageUrl: e.target.value }))}
                  className="bg-zinc-900 border-white/5 glass-input text-white text-[11px] h-9 rounded-lg"
                />
                <Button type="button" onClick={simulateImageUpload} disabled={uploading} size="sm" variant="outline" className="border-white/5 hover:bg-white/5 shrink-0 flex items-center gap-1 text-[11px] rounded-lg h-9">
                  {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  Auto-Pic
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/5 mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white rounded-lg">
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="purple-blue-gradient text-white font-semibold rounded-lg px-5">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Category"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
