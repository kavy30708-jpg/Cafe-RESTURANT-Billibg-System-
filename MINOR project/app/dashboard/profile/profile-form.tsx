"use client";

import React, { useState } from "react";
import { updateRestaurantProfile } from "@/lib/validations/actions/profile";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/ui-helpers";
import { toast } from "sonner";
import { Save, Store, User, Phone, Mail, FileText, MapPin, Clock, DollarSign, Globe, Loader2, Upload, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface ProfileFormProps {
  initialData: {
    name: string;
    logoUrl?: string | null;
    ownerName?: string | null;
    phone?: string | null;
    email?: string | null;
    gstNumber?: string | null;
    address?: string | null;
    openingTime?: string | null;
    closingTime?: string | null;
    currency?: string | null;
    timezone?: string | null;
  };
}

const currencyOptions = [
  { value: "INR", label: "INR (₹) - Indian Rupee" },
  { value: "USD", label: "USD ($) - US Dollar" },
  { value: "EUR", label: "EUR (€) - Euro" },
  { value: "GBP", label: "GBP (£) - British Pound" },
  { value: "AED", label: "AED (د.إ) - UAE Dirham" },
];

const timezoneOptions = [
  { value: "Asia/Kolkata", label: "Asia/Kolkata (IST)" },
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
  { value: "America/New_York", label: "America/New_York (EST)" },
  { value: "Europe/London", label: "Europe/London (GMT/BST)" },
  { value: "Asia/Dubai", label: "Asia/Dubai (GST)" },
];

export default function ProfileForm({ initialData }: ProfileFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: initialData.name,
    logoUrl: initialData.logoUrl || "",
    ownerName: initialData.ownerName || "",
    phone: initialData.phone || "",
    email: initialData.email || "",
    gstNumber: initialData.gstNumber || "",
    address: initialData.address || "",
    openingTime: initialData.openingTime || "11:00",
    closingTime: initialData.closingTime || "23:00",
    currency: initialData.currency || "INR",
    timezone: initialData.timezone || "Asia/Kolkata",
  });

  const [loading, setLoading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSelectChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const simulateLogoUpload = () => {
    setUploadingLogo(true);
    setTimeout(() => {
      const logos = [
        "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=150&auto=format&fit=crop&q=60",
      ];
      const logoUrl = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=60";
      setFormData((prev) => ({ ...prev, logoUrl }));
      setUploadingLogo(false);
      toast.success("Brand logo uploaded.");
    }, 1200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const res = await updateRestaurantProfile(formData);

    setLoading(false);
    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success(res?.message || "Settings stored successfully.");
      router.refresh();
    }
  };

  const staggerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 },
    },
  };

  const fieldVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title block */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Store className="h-6 w-6 text-purple-400" /> Restaurant Profile
          </h1>
          <p className="text-sm text-zinc-400">Configure brand credentials, operation schedules, and formats.</p>
        </div>
        <Button type="submit" disabled={loading} className="purple-blue-gradient hover:opacity-95 text-white font-semibold flex items-center gap-2 px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/10">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" /> Save Configuration
            </>
          )}
        </Button>
      </div>

      <motion.div
        variants={staggerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Left Side: Brand Panel */}
        <motion.div variants={fieldVariants} className="space-y-6 lg:col-span-1">
          <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col items-center text-center relative overflow-hidden group glow-card">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />

            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-purple-400" /> Brand Identity
            </h3>

            {/* Logo box */}
            <div className="relative h-28 w-28 rounded-2xl bg-zinc-950 border border-white/5 flex items-center justify-center overflow-hidden mb-4 group shadow-2xl shadow-black/60">
              {formData.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={formData.logoUrl} alt="Logo" className="object-cover h-full w-full" />
              ) : (
                <Store className="h-10 w-10 text-zinc-700" />
              )}

              {/* Hover upload button overlay */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer" onClick={simulateLogoUpload}>
                <Upload className="h-5 w-5 text-white" />
              </div>
            </div>

            <Button type="button" variant="outline" size="sm" onClick={simulateLogoUpload} disabled={uploadingLogo} className="w-full text-xs flex items-center justify-center gap-1.5 border-white/5 hover:bg-white/5 rounded-lg py-2.5">
              {uploadingLogo ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" /> Upload Image
                </>
              )}
            </Button>
            <p className="text-[9px] text-zinc-500 mt-2 font-medium">Dimensions: Square (1:1), PNG/JPG formats</p>
          </div>
        </motion.div>

        {/* Right Side: Inputs Column */}
        <motion.div variants={fieldVariants} className="space-y-6 lg:col-span-2">
          <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-6 relative overflow-hidden glow-card">
            <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

            <h3 className="text-sm font-bold text-white border-b border-white/5 pb-3">Corporate Credentials</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <Store className="h-4 w-4 text-purple-400" /> Restaurant Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Royal Spice Restaurant"
                  required
                  className="bg-zinc-900 border-white/5 text-white placeholder-zinc-600 glass-input rounded-lg h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ownerName" className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <User className="h-4 w-4 text-purple-400" /> Executive Owner
                </Label>
                <Input
                  id="ownerName"
                  name="ownerName"
                  value={formData.ownerName}
                  onChange={handleChange}
                  placeholder="Rahul Sharma"
                  required
                  className="bg-zinc-900 border-white/5 text-white placeholder-zinc-600 glass-input rounded-lg h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <Phone className="h-4 w-4 text-blue-400" /> Phone Contact
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. +91 98765 43210"
                  className="bg-zinc-900 border-white/5 text-white placeholder-zinc-600 glass-input rounded-lg h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-blue-400" /> Corporate Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="info@royalspice.in"
                  className="bg-zinc-900 border-white/5 text-white placeholder-zinc-600 glass-input rounded-lg h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="gstNumber" className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-blue-400" /> GSTIN / Tax Code
                </Label>
                <Input
                  id="gstNumber"
                  name="gstNumber"
                  value={formData.gstNumber}
                  onChange={handleChange}
                  placeholder="e.g. 24AAAAA0000A1Z5"
                  className="bg-zinc-900 border-white/5 text-white placeholder-zinc-600 glass-input rounded-lg h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address" className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-blue-400" /> Address Location
                </Label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="e.g. 101 S.G. Highway, Bodakdev, Ahmedabad"
                  className="bg-zinc-900 border-white/5 text-white placeholder-zinc-600 glass-input rounded-lg h-10"
                />
              </div>
            </div>

            <h3 className="text-sm font-bold text-white border-b border-white/5 pt-4 pb-3">Operational Localization</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="openingTime" className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-purple-400" /> Door Opening Hours
                </Label>
                <Input
                  id="openingTime"
                  name="openingTime"
                  type="time"
                  value={formData.openingTime}
                  onChange={handleChange}
                  className="bg-zinc-900 border-white/5 text-white placeholder-zinc-600 glass-input rounded-lg h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="closingTime" className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-purple-400" /> Door Closing Hours
                </Label>
                <Input
                  id="closingTime"
                  name="closingTime"
                  type="time"
                  value={formData.closingTime}
                  onChange={handleChange}
                  className="bg-zinc-900 border-white/5 text-white placeholder-zinc-600 glass-input rounded-lg h-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <DollarSign className="h-4 w-4 text-purple-400" /> Base Currency
                </Label>
                <Select
                  value={formData.currency}
                  onValueChange={(val) => handleSelectChange("currency", val)}
                  options={currencyOptions}
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-zinc-300 font-semibold text-xs flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-purple-400" /> Zone Timezone
                </Label>
                <Select
                  value={formData.timezone}
                  onValueChange={(val) => handleSelectChange("timezone", val)}
                  options={timezoneOptions}
                />
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </form>
  );
}
