import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "link" | "gradient" | "gold" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
          {
            "bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/30":
              variant === "default",
            "emerald-gold-gradient text-white shadow-lg shadow-emerald-900/40 hover:opacity-95":
              variant === "gradient",
            "bg-gold-500 text-zinc-950 hover:bg-gold-400 font-bold shadow-lg shadow-gold-500/20":
              variant === "gold",
            "border border-white/10 bg-white/5 text-zinc-200 hover:bg-emerald-500/15 hover:border-emerald-500/30 hover:text-emerald-300":
              variant === "outline",
            "text-zinc-300 hover:text-white hover:bg-white/5": variant === "ghost",
            "text-emerald-400 underline-offset-4 hover:underline": variant === "link",
            "bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-600/25":
              variant === "destructive",
          },
          {
            "h-10 px-4 py-2": size === "default",
            "h-8 px-3 text-xs": size === "sm",
            "h-12 px-6 text-base font-semibold": size === "lg",
            "h-10 w-10 p-0": size === "icon",
          },
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };

