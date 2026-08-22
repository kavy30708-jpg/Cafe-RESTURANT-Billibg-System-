import React from "react";
import { prisma } from "@/lib/prisma";
import { getActiveRestaurant } from "@/lib/restaurant";
import { getCustomerOrderHistory } from "@/lib/validations/actions/customer";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Users, ArrowLeft, ShoppingBag, Award, DollarSign, Phone, Mail, MapPin, Calendar } from "lucide-react";

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  const { id } = await params;
  const restaurant = await getActiveRestaurant();

  if (!restaurant) {
    redirect("/auth/login");
  }

  const customer = await prisma.customer.findUnique({
    where: { id },
  });

  if (!customer || customer.restaurantId !== restaurant.id) {
    notFound();
  }

  const orderHistory = await getCustomerOrderHistory(customer.id);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link href="/dashboard/customers" className="inline-flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 font-bold mb-2">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Customer Directory
          </Link>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">{customer.name}</h1>
          <p className="text-xs text-zinc-400">Detailed diner profile, order history log, and loyalty rewards overview.</p>
        </div>
      </div>

      {/* Profile Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-3">
          <div className="text-[10px] text-zinc-500 font-extrabold uppercase">Contact Metadata</div>
          <div className="space-y-2 text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-purple-400" />
              <span>{customer.mobile}</span>
            </div>
            {customer.email && (
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-purple-400" />
                <span>{customer.email}</span>
              </div>
            )}
            {customer.address && (
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-purple-400" />
                <span>{customer.address}</span>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-3 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5">
          <div className="text-[10px] text-zinc-400 font-extrabold uppercase">Total Spending & Orders</div>
          <div className="text-2xl font-black text-emerald-400">${customer.totalSpending.toFixed(2)}</div>
          <div className="text-xs text-zinc-300 flex items-center gap-1.5 font-semibold">
            <ShoppingBag className="h-3.5 w-3.5 text-emerald-400" /> {customer.totalOrders} Orders Completed
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-3 bg-gradient-to-br from-amber-500/10 to-amber-600/5">
          <div className="text-[10px] text-zinc-400 font-extrabold uppercase">Loyalty Reward Balance</div>
          <div className="text-2xl font-black text-amber-300">{customer.loyaltyPoints} Points</div>
          <div className="text-xs text-zinc-300 flex items-center gap-1.5 font-semibold">
            <Award className="h-3.5 w-3.5 text-amber-400" /> Earned 1 Point per $10 spent
          </div>
        </div>
      </div>

      {/* Order History Log */}
      <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5 font-extrabold text-sm text-white">
          Diner Order History ({orderHistory.length} Orders)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/80 text-zinc-400 uppercase font-bold text-[10px] border-b border-white/5">
              <tr>
                <th className="p-4">Order #</th>
                <th className="p-4">Type</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Payment</th>
                <th className="p-4 text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-zinc-300">
              {orderHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500 italic">
                    No past order records logged for this diner.
                  </td>
                </tr>
              ) : (
                orderHistory.map((ord) => (
                  <tr key={ord.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4 font-bold text-white">{ord.orderNumber}</td>
                    <td className="p-4 font-medium text-zinc-300">{ord.orderType}</td>
                    <td className="p-4 text-zinc-400">{new Date(ord.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 font-bold text-purple-400">{ord.status}</td>
                    <td className="p-4 font-bold text-emerald-400">{ord.paymentStatus} ({ord.paymentMethod})</td>
                    <td className="p-4 text-right font-extrabold text-emerald-400">${ord.totalAmount.toFixed(2)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
