"use client";

import React, { useState, useEffect, useTransition } from "react";
import { globalSearch } from "@/lib/validations/actions/search";
import { Search, MapPin, Tag, Utensils, Loader2, Sparkles, Building2, Flame, Clock, Phone, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Input } from "@/components/ui/input";

interface BranchResult {
  id: string;
  name: string;
  city: string | null;
  address: string | null;
  phone: string | null;
  isActive: boolean;
}

interface CategoryResult {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
}

interface MenuItemResult {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
  spicyLevel: string;
  category: {
    name: string;
  };
}

export default function GlobalSearchPage() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "menu" | "categories" | "branches">("all");
  const [results, setResults] = useState<{
    branches: BranchResult[];
    categories: CategoryResult[];
    menuItems: MenuItemResult[];
  }>({ branches: [], categories: [], menuItems: [] });

  const [isPending, startTransition] = useTransition();

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults({ branches: [], categories: [], menuItems: [] });
      return;
    }

    const timer = setTimeout(() => {
      startTransition(async () => {
        const res = await globalSearch(query);
        setResults(res as any);
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const hasResults =
    results.menuItems.length > 0 ||
    results.categories.length > 0 ||
    results.branches.length > 0;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Search className="h-6 w-6 text-purple-400" /> Global Finder
        </h1>
        <p className="text-sm text-zinc-400">Search across dishes, categories, and physical outlets simultaneously.</p>
      </div>

      {/* Unified Search Input */}
      <div className="flex items-center relative glass-input rounded-2xl border border-white/5 bg-zinc-900/50 p-1 w-full max-w-2xl mx-auto shadow-2xl">
        <Search className="absolute left-4.5 h-5 w-5 text-zinc-500" />
        <Input
          placeholder="Type dish name, category description, branch city..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-12 bg-transparent border-none text-white focus-visible:ring-0 focus-visible:ring-offset-0 placeholder-zinc-500 w-full text-sm h-12"
        />
        {isPending && (
          <div className="absolute right-4">
            <Loader2 className="h-5 w-5 text-purple-500 animate-spin" />
          </div>
        )}
      </div>

      {/* Results View */}
      {query.trim() === "" ? (
        <div className="glass-card rounded-2xl border border-white/5 p-16 text-center space-y-4 flex flex-col items-center max-w-2xl mx-auto mt-6 bg-zinc-950/20">
          <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-zinc-500 shadow-inner">
            <Sparkles className="h-6 w-6 text-purple-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Ready to search</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
              Start typing above to search the entire restaurant database instantly.
            </p>
          </div>
        </div>
      ) : isPending && !hasResults ? (
        <div className="p-16 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-8 w-8 text-purple-500 animate-spin" />
          <p className="text-xs text-zinc-500">Scanning repository databases...</p>
        </div>
      ) : !hasResults ? (
        <div className="glass-card rounded-2xl border border-white/5 p-16 text-center space-y-4 flex flex-col items-center max-w-2xl mx-auto mt-6 bg-zinc-950/20">
          <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 text-zinc-500">
            <AlertCircle className="h-6 w-6 text-zinc-600" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">No matches found</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">
              We couldn&apos;t find anything matching &quot;{query}&quot;. Try adjusting your keywords.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Tab Selector */}
          <div className="flex items-center gap-1.5 border-b border-white/5 pb-px w-full overflow-x-auto">
            {(
              [
                { id: "all", label: "All Results", count: results.menuItems.length + results.categories.length + results.branches.length },
                { id: "menu", label: "Dishes", count: results.menuItems.length },
                { id: "categories", label: "Categories", count: results.categories.length },
                { id: "branches", label: "Outlets", count: results.branches.length },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 tracking-wide uppercase transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-purple-500 text-white"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {tab.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                  activeTab === tab.id ? "bg-purple-600/20 text-purple-400" : "bg-white/5 text-zinc-500"
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-8">
            {/* Dishes Section */}
            {(activeTab === "all" || activeTab === "menu") && results.menuItems.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Utensils className="h-4 w-4 text-blue-400" /> Menu Items ({results.menuItems.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.menuItems.map((item) => (
                    <Link href="/dashboard/menu" key={item.id}>
                      <div className="glass-card p-4 rounded-xl border border-white/5 flex gap-4 hover:border-purple-500/25 transition-all group cursor-pointer h-full">
                        {item.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.imageUrl} alt={item.name} className="h-16 w-16 object-cover rounded-lg shrink-0 border border-white/10" />
                        )}
                        <div className="flex-grow min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[9px] uppercase font-bold text-blue-400">{item.category.name}</span>
                              <span className={`text-[9px] px-1.5 py-0.2 rounded-full border ${
                                item.isAvailable ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                              }`}>
                                {item.isAvailable ? "In Stock" : "Out of Stock"}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-zinc-100 group-hover:text-white truncate mt-0.5">{item.name}</h4>
                            <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">{item.description}</p>
                          </div>
                          <div className="text-xs font-extrabold text-white mt-2">${item.price.toFixed(2)}</div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Categories Section */}
            {(activeTab === "all" || activeTab === "categories") && results.categories.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="h-4 w-4 text-indigo-400" /> Categories ({results.categories.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {results.categories.map((cat) => (
                    <Link href="/dashboard/categories" key={cat.id}>
                      <div className="glass-card p-4 rounded-xl border border-white/5 flex gap-3 hover:border-purple-500/25 transition-all group cursor-pointer h-full items-center">
                        {cat.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={cat.imageUrl} alt={cat.name} className="h-10 w-10 object-cover rounded-lg shrink-0 border border-white/10" />
                        )}
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-zinc-100 group-hover:text-white truncate">{cat.name}</h4>
                          <p className="text-[10px] text-zinc-500 line-clamp-1 mt-0.5">{cat.description || "No description"}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Branches Section */}
            {(activeTab === "all" || activeTab === "branches") && results.branches.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-purple-400" /> Branches ({results.branches.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.branches.map((b) => (
                    <Link href="/dashboard/branches" key={b.id}>
                      <div className="glass-card p-4 rounded-xl border border-white/5 flex flex-col justify-between hover:border-purple-500/25 transition-all group cursor-pointer h-full gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-bold text-zinc-100 group-hover:text-white truncate">{b.name}</h4>
                            <span className="text-[10px] text-zinc-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="h-3 w-3 text-purple-500 shrink-0" /> {b.address || b.city || "No Address"}
                            </span>
                          </div>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full border uppercase font-bold tracking-wider ${
                            b.isActive ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                          }`}>
                            {b.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                        {b.phone && (
                          <div className="text-[9px] text-zinc-500 font-mono mt-1 flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5" /> {b.phone}
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
