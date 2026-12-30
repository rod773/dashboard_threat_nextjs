import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Threat Intelligence Dashboard",
    template: "%s · Threat Intelligence Dashboard",
  },
  description:
    "Dashboard de threat intelligence con feeds públicos: CVEs (NVD), Known Exploited Vulnerabilities (CISA), víctimas de ransomware (ransomware.live) y noticias de seguridad (RSS).",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <Suspense
          fallback={
            <div
              className="hidden h-screen w-60 shrink-0 border-r border-border lg:block"
              aria-hidden
            />
          }
        >
          <Sidebar />
        </Suspense>
        <div className="flex min-h-screen flex-col lg:pl-60">
          <Suspense
            fallback={<div className="h-14 border-b border-border" aria-hidden />}
          >
            <Header />
          </Suspense>
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
