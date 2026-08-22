"use client";

import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface TimeDisplayProps {
  date?: Date | string | number | null;
  format?: "short" | "full" | "timeOnly";
  className?: string;
  showIcon?: boolean;
}

export function TimeDisplay({
  date,
  format = "short",
  className = "",
  showIcon = false,
}: TimeDisplayProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <span suppressHydrationWarning className={`opacity-0 ${className}`}>--:--</span>;
  }

  const dateObj = date ? new Date(date) : new Date();

  let formattedTime = "";
  try {
    formattedTime = dateObj.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch (err) {
    formattedTime = dateObj.toLocaleTimeString();
  }

  return (
    <span suppressHydrationWarning className={`inline-flex items-center gap-1 ${className}`}>
      {showIcon && <Clock className="h-3.5 w-3.5 text-purple-400 shrink-0" />}
      {formattedTime}
    </span>
  );
}

export function LiveClockDisplay() {
  const [mounted, setMounted] = useState(false);
  const [timeStr, setTimeStr] = useState("");
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    setMounted(true);
    const updateTime = () => {
      const now = new Date();
      try {
        setTimeStr(
          now.toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        );
        setDateStr(
          now.toLocaleDateString("en-IN", {
            timeZone: "Asia/Kolkata",
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric",
          })
        );
      } catch (e) {
        setTimeStr(now.toLocaleTimeString());
        setDateStr(now.toLocaleDateString());
      }
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted || !timeStr) {
    return <div className="h-11 w-32 bg-zinc-800/45 animate-pulse rounded-xl" />;
  }

  return (
    <div
      className="flex flex-col text-left md:text-right md:items-end bg-white/5 border border-white/5 backdrop-blur-md px-4 py-2 rounded-xl"
      suppressHydrationWarning
    >
      <span className="text-zinc-100 text-sm font-black tracking-tight flex items-center gap-1.5" suppressHydrationWarning>
        <Clock className="h-3.5 w-3.5 text-purple-400" /> {timeStr}
      </span>
      <span className="text-zinc-500 text-[9px] uppercase font-bold tracking-wider mt-0.5" suppressHydrationWarning>
        {dateStr}
      </span>
    </div>
  );
}
