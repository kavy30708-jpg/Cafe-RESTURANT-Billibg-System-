"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Store, MapPin, Tag, Utensils, LayoutDashboard, LogOut, Menu, X, ChevronRight, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SidebarLinkProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick?: () => void;
}

function SidebarLink({ href, icon, label, active, onClick }: SidebarLinkProps) {
  return (
    <Link href={href} onClick={onClick} className="relative group">
      <span className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
        active 
          ? "text-white bg-purple-500/10 border border-purple-500/20 shadow-md" 
          : "text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent"
      }`}>
        {icon}
        <span className="flex-grow">{label}</span>
        {active && (
          <motion.div
            layoutId="active-indicator"
            className="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-md"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        )}
        <ChevronRight className={`h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity ${active ? "text-purple-400" : "text-zinc-500"}`} />
      </span>
    </Link>
  );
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

  const navLinks = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4.5 w-4.5" /> },
    { href: "/dashboard/profile", label: "Restaurant Profile", icon: <Store className="h-4.5 w-4.5" /> },
    { href: "/dashboard/branches", label: "Branch Management", icon: <MapPin className="h-4.5 w-4.5" /> },
    { href: "/dashboard/categories", label: "Menu Categories", icon: <Tag className="h-4.5 w-4.5" /> },
    { href: "/dashboard/menu", label: "Menu Items", icon: <Utensils className="h-4.5 w-4.5" /> },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 bg-zinc-950/80 border-b border-white/5 backdrop-blur-lg sticky top-0 z-40">
        <div className="flex items-center gap-2">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt="Logo" className="h-8 w-8 rounded-lg object-cover border border-white/10" />
          ) : (
            <div className="h-8 w-8 rounded-lg purple-blue-gradient flex items-center justify-center">
              <Utensils className="h-4.5 w-4.5 text-white" />
            </div>
          )}
          <div className="flex flex-col">
            <span className="font-bold text-xs tracking-tight text-white leading-none">{restaurantName}</span>
            <span className="text-[9px] text-zinc-500 font-medium">RestroMind AI</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1 rounded-lg border border-white/10 hover:bg-white/5 text-zinc-400 hover:text-white focus:outline-none"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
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
              className="md:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="md:hidden fixed top-0 bottom-0 left-0 w-72 bg-zinc-950 border-r border-white/5 p-6 z-50 flex flex-col justify-between"
            >
              <div className="space-y-6">
                <div className="flex items-center gap-2.5 border-b border-white/5 pb-4">
                  {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoUrl} alt="Logo" className="h-9 w-9 rounded-lg object-cover border border-white/10" />
                  ) : (
                    <div className="h-9 w-9 rounded-lg purple-blue-gradient flex items-center justify-center">
                      <Utensils className="h-5 w-5 text-white" />
                    </div>
                  )}
                  <div>
                    <h2 className="font-bold text-sm text-white leading-tight">{restaurantName}</h2>
                    <span className="text-[10px] text-purple-400 font-bold tracking-wide uppercase">Workspace</span>
                  </div>
                </div>

                <nav className="flex flex-col gap-1.5">
                  {navLinks.map((link) => (
                    <SidebarLink
                      key={link.href}
                      href={link.href}
                      icon={link.icon}
                      label={link.label}
                      active={pathname === link.href}
                      onClick={() => setMobileMenuOpen(false)}
                    />
                  ))}
                </nav>
              </div>

              <div className="border-t border-white/5 pt-4 space-y-4">
                <div className="flex items-center gap-2.5 px-3 py-1">
                  <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center border border-white/10">
                    <User className="h-4 w-4 text-zinc-400" />
                  </div>
                  <div className="flex flex-col truncate">
                    <span className="text-xs font-semibold text-white truncate">{ownerName}</span>
                    <span className="text-[9px] text-zinc-500 truncate">{userEmail}</span>
                  </div>
                </div>

                <form action={logoutAction}>
                  <Button type="submit" variant="ghost" className="w-full text-zinc-400 hover:text-red-400 justify-start hover:bg-red-500/10 rounded-xl">
                    <LogOut className="mr-2 h-4.5 w-4.5" /> Sign Out
                  </Button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col justify-between w-64 bg-zinc-950 border-r border-white/5 p-6 fixed h-screen overflow-y-auto z-30">
        <div className="space-y-6">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3 pb-5 border-b border-white/5">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="Logo" className="h-9 w-9 rounded-xl object-cover border border-white/10 shadow-lg shadow-purple-500/5" />
            ) : (
              <div className="h-9 w-9 rounded-xl purple-blue-gradient flex items-center justify-center shadow-lg shadow-purple-500/10">
                <Utensils className="h-5 w-5 text-white" />
              </div>
            )}
            <div className="flex flex-col truncate">
              <h1 className="text-sm font-bold tracking-tight text-white leading-tight truncate">
                {restaurantName}
              </h1>
              <p className="text-[9px] text-zinc-500 font-semibold tracking-wide uppercase mt-0.5">RestroMind AI</p>
            </div>
          </div>

          {/* Links */}
          <nav className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <SidebarLink
                key={link.href}
                href={link.href}
                icon={link.icon}
                label={link.label}
                active={pathname === link.href}
              />
            ))}
          </nav>
        </div>

        {/* Footer User Info & Sign Out */}
        <div className="border-t border-white/5 pt-4 space-y-4">
          <div className="flex items-center gap-2.5 px-3 py-1">
            <div className="h-8 w-8 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center shrink-0">
              <User className="h-4.5 w-4.5 text-zinc-400" />
            </div>
            <div className="flex flex-col truncate">
              <span className="text-xs font-semibold text-zinc-200 truncate">{ownerName}</span>
              <span className="text-[9px] text-zinc-500 truncate">{userEmail}</span>
            </div>
          </div>

          <form action={logoutAction}>
            <Button type="submit" variant="ghost" className="w-full text-zinc-400 hover:text-red-400 justify-start hover:bg-red-500/10 rounded-xl">
              <LogOut className="mr-2 h-4.5 w-4.5" /> Sign Out
            </Button>
          </form>
        </div>
      </aside>

      {/* Main page wrapper */}
      <main className="flex-grow md:pl-64 p-6 md:p-8 overflow-y-auto w-full min-h-screen">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-6xl mx-auto h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
