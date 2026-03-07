"use client";

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const tabs = [
  { name: "编码方案", path: "/encoding" },
  { name: "公式库", path: "/algorithms" },
  { name: "打乱生成器", path: "/scramble" },
  { name: "记忆计时器", path: "/timer" },
  { name: "记忆训练", path: "/training" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  return (
    <html lang="zh">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-slate-50`}
      >
        {/* Header */}
        <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 py-6">
            <h1 className="text-2xl font-bold">魔方盲拧练习</h1>
            <p className="text-sm text-slate-400">M2/R2 进阶训练平台</p>
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="border-b border-slate-800 bg-slate-900/30">
          <div className="mx-auto max-w-6xl px-4">
            <div className="flex gap-1">
              {tabs.map((tab) => {
                const isActive = pathname === tab.path || pathname.startsWith(tab.path + "/");
                return (
                  <Link
                    key={tab.path}
                    href={tab.path}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                      isActive
                        ? "border-blue-500 text-blue-400"
                        : "border-transparent text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {tab.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="mx-auto max-w-6xl px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
