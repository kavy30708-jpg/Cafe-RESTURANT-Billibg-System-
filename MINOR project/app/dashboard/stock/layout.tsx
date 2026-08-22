import React from "react";
import StockHeaderNav from "./components/stock-header-nav";

export const dynamic = "force-dynamic";

export default function StockLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full min-h-screen pb-12">
      <StockHeaderNav />
      <div>{children}</div>
    </div>
  );
}
