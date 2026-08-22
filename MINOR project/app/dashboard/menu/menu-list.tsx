"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  deleteAllMenuItemsAction,
  toggleMenuItemAvailability,
  toggleMenuItemFeatured,
} from "@/lib/validations/actions/menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch, Select, Dialog } from "@/components/ui/ui-helpers";
import { toast } from "sonner";
import { Plus, Search, Edit2, Trash2, Utensils, Loader2, Upload, Star, Flame, Clock, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface MenuItem {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  price: number;
  discount: number;
  tax: number;
  prepTime: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isVeg: boolean;
  spicyLevel: string;
  category: {
    id: string;
    name: string;
  };
}

interface CategoryOption {
  id: string;
  name: string;
}

interface MenuListProps {
  initialItems: MenuItem[];
  initialTotal: number;
  categories: CategoryOption[];
}

const spicyOptions = [
  { value: "LOW", label: "Mild / Low" },
  { value: "MEDIUM", label: "Medium Spicy" },
  { value: "HIGH", label: "Hot / High" },
  { value: "EXTRA_SPICY", label: "Extra Spicy" },
];

export default function MenuList({ initialItems, initialTotal, categories }: MenuListProps) {
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterVeg, setFilterVeg] = useState("all");
  const [filterAvailable, setFilterAvailable] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt-desc");
  const [page, setPage] = useState(1);
  const limit = 6;

  const [isPending, startTransition] = useTransition();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const [formValues, setFormValues] = useState({
    name: "",
    categoryId: "",
    description: "",
    imageUrl: "",
    price: "",
    discount: "0",
    tax: "0",
    prepTime: "15",
    isAvailable: true,
    isFeatured: false,
    isVeg: true,
    spicyLevel: "MEDIUM",
  });

  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Helper to ensure menu items state is strictly maintained as an array
  const safeSetMenuItemsResponse = (res: any) => {
    if (Array.isArray(res?.menuItems)) {
      setItems(res.menuItems);
      setTotal(res.total || 0);
    } else if (Array.isArray(res)) {
      setItems(res);
    } else {
      console.warn("MenuItems response is not an array:", res);
      setItems([]);
    }
  };

  // One-click direct delete for single menu item (no modal confirmation)
  const handleDirectDelete = async (item: MenuItem) => {
    // Instant optimistic UI state update
    setItems((prev) => (Array.isArray(prev) ? prev.filter((i) => i.id !== item.id) : []));
    setTotal((t) => Math.max(0, t - 1));
    toast.success("Menu item deleted successfully.");

    const res = await deleteMenuItem(item.id);
    if (res?.error) {
      toast.error(res.error);
      const updated = await getMenuItems(search, filterCategory, filterVeg, filterAvailable, page, limit, sortBy);
      safeSetMenuItemsResponse(updated);
    }
  };

  // One-click direct delete for ALL menu items belonging to current restaurant
  const handleDeleteAllMenuItems = async () => {
    setItems([]);
    setTotal(0);
    toast.success("All menu items deleted successfully.");

    const res = await deleteAllMenuItemsAction();
    if (res?.error) {
      toast.error(res.error);
      const updated = await getMenuItems(search, filterCategory, filterVeg, filterAvailable, page, limit, sortBy);
      safeSetMenuItemsResponse(updated);
    }
  };

  // Debounced search and filters
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      startTransition(async () => {
        const res = await getMenuItems(search, filterCategory, filterVeg, filterAvailable, page, limit, sortBy);
        safeSetMenuItemsResponse(res);
      });
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [search, filterCategory, filterVeg, filterAvailable, page, sortBy]);

  const handleOpenCreate = () => {
    setSelectedItem(null);
    setFormValues({
      name: "",
      categoryId: Array.isArray(categories) && categories[0]?.id ? categories[0].id : "",
      description: "",
      imageUrl: "",
      price: "",
      discount: "0",
      tax: "0",
      prepTime: "15",
      isAvailable: true,
      isFeatured: false,
      isVeg: true,
      spicyLevel: "MEDIUM",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setSelectedItem(item);
    setFormValues({
      name: item.name,
      categoryId: item.category?.id || "",
      description: item.description || "",
      imageUrl: item.imageUrl || "",
      price: item.price.toString(),
      discount: item.discount.toString(),
      tax: item.tax.toString(),
      prepTime: item.prepTime.toString(),
      isAvailable: item.isAvailable,
      isFeatured: item.isFeatured,
      isVeg: item.isVeg,
      spicyLevel: item.spicyLevel,
    });
    setIsModalOpen(true);
  };

  const handleToggleAvailable = async (itemId: string, current: boolean) => {
    const nextVal = !current;
    setItems((prev) =>
      Array.isArray(prev) ? prev.map((i) => (i.id === itemId ? { ...i, isAvailable: nextVal } : i)) : []
    );

    const res = await toggleMenuItemAvailability(itemId, nextVal);
    if (res?.error) {
      toast.error(res.error);
      setItems((prev) =>
        Array.isArray(prev) ? prev.map((i) => (i.id === itemId ? { ...i, isAvailable: current } : i)) : []
      );
    } else {
      toast.success(res.message);
    }
  };

  const handleToggleFeatured = async (itemId: string, current: boolean) => {
    const nextVal = !current;
    setItems((prev) =>
      Array.isArray(prev) ? prev.map((i) => (i.id === itemId ? { ...i, isFeatured: nextVal } : i)) : []
    );

    const res = await toggleMenuItemFeatured(itemId, nextVal);
    if (res?.error) {
      toast.error(res.error);
      setItems((prev) =>
        Array.isArray(prev) ? prev.map((i) => (i.id === itemId ? { ...i, isFeatured: current } : i)) : []
      );
    } else {
      toast.success(res.message);
    }
  };

  const simulateImageUpload = () => {
    setUploading(true);
    setTimeout(() => {
      const foodImages: Record<string, string> = {
        paneer: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&auto=format&fit=crop&q=60",
        dosa: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=400&auto=format&fit=crop&q=60",
        biryani: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop&q=60",
        dal: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&auto=format&fit=crop&q=60",
        bhaji: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&auto=format&fit=crop&q=60",
        lassi: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=400&auto=format&fit=crop&q=60",
        chai: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&auto=format&fit=crop&q=60",
        noodles: "https://images.unsplash.com/photo-1618412631525-45a80509a25b?w=400&auto=format&fit=crop&q=60",
        samosa: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&auto=format&fit=crop&q=60",
        sweets: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&auto=format&fit=crop&q=60",
      };

      const nameLower = formValues.name.toLowerCase();
      let matchedImg = "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&auto=format&fit=crop&q=60";

      for (const key in foodImages) {
        if (nameLower.includes(key)) {
          matchedImg = foodImages[key];
          break;
        }
      }

      setFormValues((prev) => ({ ...prev, imageUrl: matchedImg }));
      setUploading(false);
      toast.success("Indian dish image matched.");
    }, 1200);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    let res;
    if (selectedItem) {
      res = await updateMenuItem(selectedItem.id, formValues);
    } else {
      res = await createMenuItem(formValues);
    }

    setSubmitting(false);
    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success(res.message);
      setIsModalOpen(false);
      const updated = await getMenuItems(search, filterCategory, filterVeg, filterAvailable, page, limit);
      safeSetMenuItemsResponse(updated);
    }
  };

  const categoryOptions = React.useMemo(
    () => (Array.isArray(categories) ? categories.map((c) => ({ value: c.id, label: c.name })) : []),
    [categories]
  );
  const filterCategoryOptions = React.useMemo(
    () => [
      { value: "all", label: "All Categories" },
      ...(Array.isArray(categories) ? categories.map((c) => ({ value: c.id, label: c.name })) : []),
    ],
    [categories]
  );

  const vegOptions = [
    { value: "all", label: "All Food Types" },
    { value: "true", label: "Vegetarian" },
    { value: "false", label: "Non-Vegetarian" },
  ];

  const availableOptions = [
    { value: "all", label: "All Availability" },
    { value: "true", label: "In Stock" },
    { value: "false", label: "Out of Stock" },
  ];

  const calculateFinalPrice = (price: number, discount: number, tax: number) => {
    const discountedPrice = price - (price * (discount / 100));
    return discountedPrice + (discountedPrice * (tax / 100));
  };

  const totalPages = Math.ceil(total / limit) || 1;

  const listVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.04 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-white">
            <Utensils className="h-6 w-6 text-emerald-400" /> Menu Items Registry
          </h1>
          <p className="text-sm text-zinc-400">Configure dishes, details, prices, availability, and customizations.</p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          {items.length > 0 && (
            <Button
              onClick={handleDeleteAllMenuItems}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-semibold flex items-center gap-1.5 px-4 py-2.5 rounded-xl transition-all text-xs"
            >
              <Trash2 className="h-4 w-4 text-red-400" /> Delete All Menu Items
            </Button>
          )}
          <Button onClick={handleOpenCreate} disabled={categories.length === 0} className="emerald-gold-gradient hover:opacity-95 text-white font-bold flex items-center gap-1.5 px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-900/30">
            <Plus className="h-4.5 w-4.5" /> Add Food Item
          </Button>
        </div>
      </div>

      {categories.length === 0 && (
        <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400 flex items-center gap-3 text-xs leading-relaxed">
          <AlertCircle className="h-5 w-5 shrink-0 animate-bounce" />
          <div>
            Before creating menu items, please configure at least one active category on the <a href="/dashboard/categories" className="underline font-bold hover:text-white transition-colors">Categories Settings</a> page.
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 w-full">
        {/* Search */}
        <div className="flex items-center relative glass-input rounded-xl border border-white/5 bg-zinc-900/50">
          <Search className="absolute left-3.5 h-4 w-4 text-zinc-500" />
          <Input
            placeholder="Search food item..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10 bg-transparent border-none text-white focus-visible:ring-0 focus-visible:ring-offset-0 placeholder-zinc-600 w-full text-xs h-10"
          />
        </div>

        {/* Category Filter */}
        <Select
          value={filterCategory}
          onValueChange={(val) => {
            setFilterCategory(val);
            setPage(1);
          }}
          options={filterCategoryOptions}
        />

        {/* Veg/Non-Veg Filter */}
        <Select
          value={filterVeg}
          onValueChange={(val) => {
            setFilterVeg(val);
            setPage(1);
          }}
          options={vegOptions}
        />

        {/* Available Filter */}
        <Select
          value={filterAvailable}
          onValueChange={(val) => {
            setFilterAvailable(val);
            setPage(1);
          }}
          options={availableOptions}
        />

        {/* Sorting Dropdown */}
        <Select
          value={sortBy}
          onValueChange={(val) => {
            setSortBy(val);
            setPage(1);
          }}
          options={[
            { value: "createdAt-desc", label: "Sort: Newest" },
            { value: "price-asc", label: "Sort: Price (Low to High)" },
            { value: "price-desc", label: "Sort: Price (High to Low)" },
            { value: "name-asc", label: "Sort: Name (A-Z)" },
            { value: "name-desc", label: "Sort: Name (Z-A)" },
            { value: "prepTime-asc", label: "Sort: Prep Time" },
            { value: "discount-desc", label: "Sort: Big Discounts" },
          ]}
        />
      </div>

      {/* Item Cards Grid */}
      {isPending && (!Array.isArray(items) || items.length === 0) ? (
        <div className="p-16 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-8 w-8 text-purple-500 animate-spin" />
          <p className="text-xs text-zinc-500">Querying active food database...</p>
        </div>
      ) : !Array.isArray(items) || items.length === 0 ? (
        <div className="glass-card rounded-2xl border border-white/5 p-16 text-center space-y-4 flex flex-col items-center bg-zinc-950/20 shadow-2xl">
          <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/15 text-zinc-500 shadow-inner">
            <Utensils className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">No active dishes found</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
              Ready to construct your menu? Add tasty dishes complete with pricing, categories, and spiciness scales.
            </p>
          </div>
          {Array.isArray(categories) && categories.length > 0 && (
            <Button onClick={handleOpenCreate} variant="outline" size="sm" className="border-white/5 hover:bg-white/5 rounded-lg text-xs font-semibold">
              Create First Dish
            </Button>
          )}
        </div>
      ) : (
        <motion.div
          variants={listVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {Array.isArray(items) &&
              items.map((item) => (
              <motion.div
                key={item.id}
                variants={cardVariants}
                className="glass-card border border-white/5 rounded-2xl overflow-hidden flex flex-col h-full relative group glow-card"
              >
                {/* Food Image */}
                <div className="h-40 w-full bg-zinc-950 border-b border-white/5 relative overflow-hidden">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt={item.name} className="object-cover h-full w-full group-hover:scale-[1.03] transition-transform duration-300" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-zinc-700">
                      <Utensils className="h-10 w-10" />
                    </div>
                  )}

                  {/* Veg Tag */}
                  <span className={`absolute top-3 left-3 text-[9px] px-2 py-0.5 rounded-full font-bold border tracking-wider uppercase ${
                    item.isVeg 
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                      : "bg-red-500/10 text-red-400 border-red-500/20"
                  }`}>
                    {item.isVeg ? "Veg" : "Non-Veg"}
                  </span>

                  {/* Featured Button */}
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(item.id, item.isFeatured)}
                    className={`absolute top-3 right-3 p-1.5 rounded-full border transition-colors ${
                      item.isFeatured 
                        ? "bg-purple-600/85 text-yellow-300 border-purple-500/25 shadow-md shadow-purple-500/15" 
                        : "bg-black/60 text-zinc-400 border-white/5 hover:text-yellow-300"
                    }`}
                  >
                    <Star className="h-4 w-4 fill-current" />
                  </button>
                </div>

                {/* Details */}
                <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-purple-400">
                        {item.category.name}
                      </span>
                      <div className="flex items-center gap-1 text-[9px] text-zinc-500 font-mono">
                        <Clock className="h-3.5 w-3.5 text-zinc-600" /> {item.prepTime}m
                      </div>
                    </div>
                    <h3 className="text-base font-bold text-zinc-100 group-hover:text-white transition-colors flex items-center justify-between gap-2">
                      <span className="truncate">{item.name}</span>
                      {item.spicyLevel !== "LOW" && (
                        <div className="flex items-center text-orange-500 scale-90 shrink-0 select-none bg-orange-500/5 border border-orange-500/10 rounded-full px-1.5 py-0.5">
                          <Flame className="h-3 w-3 fill-current" />
                          <span className="text-[8px] font-black uppercase ml-0.5">{item.spicyLevel}</span>
                        </div>
                      )}
                    </h3>
                    <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                      {item.description || <span className="italic text-zinc-600">No description provided.</span>}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline justify-between border-t border-white/5 pt-3">
                    <div>
                      <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-wide">Base Price</div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-extrabold text-white">
                          ₹{calculateFinalPrice(item.price, item.discount, item.tax).toFixed(2)}
                        </span>
                        {item.discount > 0 && (
                          <span className="text-[11px] text-zinc-500 line-through">
                            ₹{item.price.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                    {item.discount > 0 && (
                      <span className="bg-purple-500/15 text-purple-400 border border-purple-500/20 rounded-md text-[9px] px-1.5 py-0.5 font-bold uppercase tracking-wider">
                        {item.discount}% OFF
                      </span>
                    )}
                  </div>

                  {/* Stock Availability Footer */}
                  <div className="flex items-center justify-between border-t border-white/5 pt-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={item.isAvailable}
                        onCheckedChange={() => handleToggleAvailable(item.id, item.isAvailable)}
                      />
                      <span className={`text-[9px] uppercase font-bold tracking-wider ${
                        item.isAvailable ? "text-emerald-400" : "text-zinc-500"
                      }`}>
                        {item.isAvailable ? "In Stock" : "Out of Stock"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenEdit(item)}
                        className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDirectDelete(item)}
                        className="h-8 px-2.5 text-xs text-red-400 hover:text-white hover:bg-red-500/20 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-1 font-bold transition-all"
                        title="One-click delete menu item"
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
      {totalPages > 1 && (
        <div className="glass-card rounded-2xl border border-white/5 px-6 py-4 flex items-center justify-between bg-zinc-950/20">
          <span className="text-[10px] text-zinc-500 font-medium">
            Showing page {page} of {totalPages} &bull; {total} items total
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="border-white/5 text-white hover:bg-white/5 disabled:opacity-30 rounded-lg text-xs"
            >
              Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="border-white/5 text-white hover:bg-white/5 disabled:opacity-30 rounded-lg text-xs"
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedItem ? "Configure Food Item" : "Create Food Item"}
        description={selectedItem ? "Update parameters for this food dish." : "Insert specs to compile a new menu asset."}
      >
        <form onSubmit={handleSave} className="space-y-4 text-left max-h-[75vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="item-name" className="text-zinc-400 text-xs">Food Name *</Label>
              <Input
                id="item-name"
                placeholder="e.g. Paneer Butter Masala"
                value={formValues.name}
                onChange={(e) => setFormValues((v) => ({ ...v, name: e.target.value }))}
                required
                className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-zinc-400 text-xs">Menu Category *</Label>
              <Select
                value={formValues.categoryId}
                onValueChange={(val) => setFormValues((v) => ({ ...v, categoryId: val }))}
                options={categoryOptions}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="item-desc" className="text-zinc-400 text-xs">Description</Label>
            <Input
              id="item-desc"
              placeholder="e.g. Cottage cheese cubes cooked in rich tomato cashew gravy with butter"
              value={formValues.description}
              onChange={(e) => setFormValues((v) => ({ ...v, description: e.target.value }))}
              className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="item-price" className="text-zinc-400 text-xs">Base Price (₹) *</Label>
              <Input
                id="item-price"
                type="number"
                step="1"
                min="0"
                placeholder="250"
                value={formValues.price}
                onChange={(e) => setFormValues((v) => ({ ...v, price: e.target.value }))}
                required
                className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="item-discount" className="text-zinc-400 text-xs">Discount (%)</Label>
              <Input
                id="item-discount"
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={formValues.discount}
                onChange={(e) => setFormValues((v) => ({ ...v, discount: e.target.value }))}
                className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="item-tax" className="text-zinc-400 text-xs">GST (%)</Label>
              <Input
                id="item-tax"
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={formValues.tax}
                onChange={(e) => setFormValues((v) => ({ ...v, tax: e.target.value }))}
                className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="item-prep" className="text-zinc-400 text-xs">Prep Time (mins)</Label>
              <Input
                id="item-prep"
                type="number"
                min="1"
                placeholder="15"
                value={formValues.prepTime}
                onChange={(e) => setFormValues((v) => ({ ...v, prepTime: e.target.value }))}
                className="bg-zinc-900 border-white/5 glass-input text-white rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-zinc-400 text-xs">Spicy Scale</Label>
              <Select
                value={formValues.spicyLevel}
                onValueChange={(val) => setFormValues((v) => ({ ...v, spicyLevel: val }))}
                options={spicyOptions}
              />
            </div>
          </div>

          <div className="flex items-center gap-6 py-2.5 border-y border-white/5">
            <div className="flex items-center gap-2">
              <Switch
                checked={formValues.isVeg}
                onCheckedChange={(val) => setFormValues((v) => ({ ...v, isVeg: val }))}
              />
              <Label className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
                Vegetarian Recipe
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={formValues.isFeatured}
                onCheckedChange={(val) => setFormValues((v) => ({ ...v, isFeatured: val }))}
              />
              <Label className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">
                Star on Dashboard
              </Label>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-400 text-xs">Food Image</Label>
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 bg-zinc-900 rounded-xl border border-white/5 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
                {formValues.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={formValues.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <Utensils className="h-5 w-5 text-zinc-700" />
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
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Dish"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
