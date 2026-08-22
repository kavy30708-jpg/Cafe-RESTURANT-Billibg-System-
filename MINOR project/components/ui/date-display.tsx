"use client";

import React, { useState, useEffect } from "react";
import { Calendar } from "lucide-react";

interface DateDisplayProps {
  date?: Date | string | number | null;
  format?: "short" | "full" | "dateOnly";
  className?: string;
  showIcon?: boolean;
}

export function DateDisplay({
  date,
  format = "short",
  className = "",
  showIcon = false,
}: DateDisplayProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <span suppressHydrationWarning className={`opacity-0 ${className}`}>--/--/----</span>;
  }

  const dateObj = date ? new Date(date) : new Date();

  let formattedDate = "";
  try {
    formattedDate = dateObj.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch (err) {
    formattedDate = dateObj.toLocaleDateString();
  }

  return (
    <span suppressHydrationWarning className={`inline-flex items-center gap-1 ${className}`}>
      {showIcon && <Calendar className="h-3.5 w-3.5 text-zinc-500 shrink-0" />}
      {formattedDate}
    </span>
  );
}
