import type { Metadata } from "next";
import "./globals.css";
import { ToasterProvider } from "@/components/providers/toaster-provider";

export const metadata: Metadata = {
  title: "RestroMind AI - Restaurant Management SaaS",
  description: "Multi-tenant Restaurant Management & Operations SaaS Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased bg-zinc-950 text-white selection:bg-purple-500 selection:text-white">
        {children}
        <ToasterProvider />
      </body>
    </html>
  );
}
