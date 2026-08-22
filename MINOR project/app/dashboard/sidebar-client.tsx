"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import {
  Store,
  MapPin,
  Tag,
  Utensils,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  X,
  User,
  Search,
  QrCode,
  CreditCard,
  Sparkles,
  Package,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface NavGroup {
  title: string;
  items: {
    href: string;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[];
}

interface SidebarClientProps {
  restaurantName: string;
  logoUrl?: string | null;
  userEmail: string;
  ownerName: string;
  children: React.ReactNode;
}

export default function SidebarClient({
  restaurantName,
  logoUrl,
  userEmail,
  ownerName,
  children,
}: SidebarClientProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null);

  useEffect(() => {
    const savedState = localStorage.getItem("restromind_sidebar_collapsed");
    if (savedState !== null) {
      setIsCollapsed(savedState === "true");
    }
  }, []);

  const toggleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("restromind_sidebar_collapsed", String(newState));
  };

  const navGroups: NavGroup[] = [
    {
      title: "MAIN",
      items: [
        {
          href: "/dashboard",
          label: "Dashboard",
          icon: <LayoutDashboard className="h-4.5 w-4.5" />,
        },
        {
          href: "/dashboard/search",
          label: "Global Finder",
          icon: <Search className="h-4.5 w-4.5" />,
        },
        {
          href: "/dashboard/ai-assistant",
          label: "AI Intelligence",
          icon: <Sparkles className="h-4.5 w-4.5 text-purple-400" />,
          badge: "AI",
        },
      ],
    },
    {
      title: "RESTAURANT",
      items: [
        {
          href: "/dashboard/profile",
          label: "Restaurant Profile",
          icon: <Store className="h-4.5 w-4.5 text-emerald-400" />,
        },
        {
          href: "/dashboard/branches",
          label: "Branch Management",
          icon: <MapPin className="h-4.5 w-4.5 text-sky-400" />,
        },
      ],
    },
    {
      title: "MENU",
      items: [
        {
          href: "/dashboard/categories",
          label: "Menu Categories",
          icon: <Tag className="h-4.5 w-4.5 text-indigo-400" />,
        },
        {
          href: "/dashboard/menu",
          label: "Menu Items",
          icon: <Utensils className="h-4.5 w-4.5 text-amber-400" />,
        },
      ],
    },
    {
      title: "OPERATIONS",
      items: [
        {
          href: "/dashboard/billing",
          label: "POS Billing",
          icon: <CreditCard className="h-4.5 w-4.5 text-purple-400" />,
        },
        {
          href: "/dashboard/customer-qr",
          label: "Customer QR Codes",
          icon: <QrCode className="h-4.5 w-4.5 text-cyan-400" />,
        },
        {
          href: "/dashboard/stock",
          label: "Stock Management",
          icon: <Package className="h-4.5 w-4.5 text-orange-400" />,
        },
      ],
    },
    {
      title: "ANALYTICS",
      items: [
        {
          href: "/dashboard/stock/reports",
          label: "Sales & Reports",
          icon: <BarChart3 className="h-4.5 w-4.5 text-blue-400" />,
        },
      ],
    },
    {
      title: "SYSTEM",
      items: [
        {
          href: "/dashboard/profile",
          label: "Settings",
          icon: <Settings className="h-4.5 w-4.5 text-zinc-400" />,
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col md:flex-row font-sans">
      {/* Mobile Top Bar */}
      <header className="md:hidden flex items-center justify-between px-5 py-3.5 bg-zinc-950/90 border-b border-white/10 backdrop-blur-xl sticky top-0 z-40">
        <div className="flex items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="Logo"
              className="h-8 w-8 rounded-xl object-cover border border-purple-500/20 shadow-md shadow-purple-500/10"
            />
          ) : (
            <div className="h-8 w-8 rounded-xl purple-blue-gradient flex items-center justify-center shadow-md shadow-purple-500/20">
              <Utensils className="h-4 w-4 text-white" />
            </div>
          )}
          <div className="flex flex-col">
            <span className="font-bold text-xs tracking-tight text-white leading-none">
              {restaurantName}
            </span>
            <span className="text-[10px] text-purple-400 font-medium">RestoMind AI</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 transition-all focus:outline-none"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden fixed inset-0 bg-black/80 backdrop-blur-md z-40"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="md:hidden fixed top-0 bottom-0 left-0 w-72 bg-zinc-950 border-r border-white/10 p-5 z-50 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    {logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={logoUrl}
                        alt="Logo"
                        className="h-9 w-9 rounded-xl object-cover border border-emerald-500/30 shadow-md shadow-emerald-900/20"
                      />
                    ) : (
                      <div className="h-9 w-9 rounded-xl emerald-gold-gradient flex items-center justify-center shadow-md shadow-emerald-900/20">
                        <Utensils className="h-4.5 w-4.5 text-white" />
                      </div>
                    )}
                    <div>
                      <h2 className="font-bold text-sm text-white leading-tight">
                        {restaurantName}
                      </h2>
                      <span className="text-[10px] text-gold-400 font-bold tracking-wider uppercase flex items-center gap-1">
                        RestoMind Platform ✨
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 rounded-lg text-zinc-400 hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {navGroups.map((group) => (
                  <div key={group.title} className="space-y-1">
                    <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-3 mb-1">
                      {group.title}
                    </h3>
                    {group.items.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                            isActive
                              ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 shadow-sm"
                              : "text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent"
                          }`}
                        >
                          {item.icon}
                          <span className="flex-grow">{item.label}</span>
                          {item.badge && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-gold-500/20 text-gold-300 font-extrabold border border-gold-500/30">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-4 space-y-3 mt-6">
                <div className="flex items-center gap-3 px-2 py-1">
                  <div className="h-8 w-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <User className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="flex flex-col truncate">
                    <span className="text-xs font-semibold text-white truncate">{ownerName}</span>
                    <span className="text-[10px] text-zinc-400 truncate">{userEmail}</span>
                  </div>
                </div>

                <form action={logoutAction}>
                  <Button
                    type="submit"
                    variant="ghost"
                    className="w-full text-zinc-400 hover:text-red-400 justify-start hover:bg-red-500/10 rounded-xl text-xs"
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Sign Out
                  </Button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Collapsible Left Sidebar */}
      <aside
        className={`hidden md:flex flex-col justify-between bg-[#080A0A]/95 border-r border-white/10 p-4 fixed h-screen overflow-y-auto z-30 transition-all duration-300 ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="space-y-6">
          {/* Header Brand */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10 relative">
            <Link
              href="/dashboard"
              className={`flex items-center gap-3 overflow-hidden transition-all ${
                isCollapsed ? "justify-center w-full" : ""
              }`}
            >
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt="Logo"
                  className="h-9 w-9 rounded-xl object-cover border border-emerald-500/30 shadow-md shadow-emerald-900/20 shrink-0"
                />
              ) : (
                <div className="h-9 w-9 rounded-xl emerald-gold-gradient flex items-center justify-center shadow-lg shadow-emerald-900/20 shrink-0">
                  <Utensils className="h-5 w-5 text-white" />
                </div>
              )}
              {!isCollapsed && (
                <div className="flex flex-col truncate">
                  <h1 className="text-xs font-bold tracking-tight text-white leading-tight truncate">
                    {restaurantName}
                  </h1>
                  <p className="text-[9px] text-gold-400 font-bold tracking-wider uppercase mt-0.5 flex items-center gap-1">
                    RestoMind AI <span className="text-emerald-400">•</span>
                  </p>
                </div>
              )}
            </Link>

            {/* Collapse Toggle Button */}
            <button
              type="button"
              onClick={toggleCollapse}
              title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              className={`p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-emerald-500/20 hover:border-emerald-500/30 text-zinc-400 hover:text-emerald-300 transition-all focus:outline-none ${
                isCollapsed ? "absolute -right-3 top-3 bg-zinc-900 shadow-md z-40" : ""
              }`}
            >
              {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
            </button>
          </div>

          {/* Grouped Links */}
          <nav className="flex flex-col gap-5">
            {navGroups.map((group) => (
              <div key={group.title} className="space-y-1">
                {!isCollapsed ? (
                  <h3 className="text-[9.5px] font-bold text-zinc-500 uppercase tracking-widest px-3 mb-1">
                    {group.title}
                  </h3>
                ) : (
                  <div className="h-px bg-white/5 my-2" />
                )}
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <div
                      key={item.href}
                      className="relative"
                      onMouseEnter={() => isCollapsed && setHoveredTooltip(item.label)}
                      onMouseLeave={() => setHoveredTooltip(null)}
                    >
                      <Link
                        href={item.href}
                        className={`relative flex items-center ${
                          isCollapsed ? "justify-center p-2.5" : "gap-3 px-3.5 py-2.5"
                        } rounded-xl text-xs font-medium transition-all duration-200 group ${
                          isActive
                            ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 shadow-md shadow-emerald-950 font-semibold"
                            : "text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent"
                        }`}
                      >
                        <div className="shrink-0">{item.icon}</div>
                        {!isCollapsed && <span className="flex-grow truncate">{item.label}</span>}
                        {!isCollapsed && item.badge && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-gold-500/20 text-gold-300 font-extrabold border border-gold-500/30">
                            {item.badge}
                          </span>
                        )}

                        {/* Active Glow Indicator */}
                        {isActive && (
                          <motion.div
                            layoutId="active-nav-glow"
                            className="absolute left-0 w-1 h-5 bg-emerald-400 rounded-r-full shadow-[0_0_12px_#10B981]"
                            transition={{ type: "spring", stiffness: 350, damping: 30 }}
                          />
                        )}
                      </Link>

                      {/* Tooltip on Collapsed Sidebar */}
                      {isCollapsed && hoveredTooltip === item.label && (
                        <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-zinc-900 border border-emerald-500/30 text-emerald-300 text-xs font-medium rounded-lg shadow-xl whitespace-nowrap z-50 pointer-events-none">
                          {item.label}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Footer User Info & Sign Out */}
        <div className="border-t border-white/10 pt-4 space-y-3">
          <div
            className={`flex items-center ${
              isCollapsed ? "justify-center" : "gap-3 px-2 py-1"
            }`}
          >
            <div className="h-8 w-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <User className="h-4 w-4 text-emerald-400" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col truncate">
                <span className="text-xs font-semibold text-white truncate">{ownerName}</span>
                <span className="text-[10px] text-zinc-400 truncate">{userEmail}</span>
              </div>
            )}
          </div>

          <form action={logoutAction}>
            <Button
              type="submit"
              variant="ghost"
              className={`w-full text-zinc-400 hover:text-red-400 ${
                isCollapsed ? "justify-center p-2" : "justify-start px-3"
              } hover:bg-red-500/10 rounded-xl text-xs`}
              title="Sign Out"
            >
              <LogOut className={`${isCollapsed ? "" : "mr-2"} h-4 w-4`} />
              {!isCollapsed && <span>Sign Out</span>}
            </Button>
          </form>
        </div>
      </aside>

      {/* Main page wrapper */}
      <main
        className={`flex-grow ${
          isCollapsed ? "md:pl-20" : "md:pl-64"
        } p-4 md:p-8 overflow-y-auto w-full min-h-screen transition-all duration-300`}
      >
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
