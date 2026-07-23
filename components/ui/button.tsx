import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "link" | "gradient" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
          {
            "bg-purple-600 text-white hover:bg-purple-700 shadow-lg shadow-purple-600/25":
              variant === "default",
            "purple-blue-gradient text-white shadow-lg shadow-purple-600/30 hover:opacity-95":
              variant === "gradient",
            "border border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20":
              variant === "outline",
            "text-gray-300 hover:text-white hover:bg-white/5": variant === "ghost",
            "text-purple-400 underline-offset-4 hover:underline": variant === "link",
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
