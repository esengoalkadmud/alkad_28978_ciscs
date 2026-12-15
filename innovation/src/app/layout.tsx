import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Header } from "@/components/nav/header";
import { Sidebar } from "@/components/nav/sidebar";
import { Providers } from "@/components/providers";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "CISCS Vault - Culinary Inventory & Spoilage Control",
  description:
    "Oracle PL/SQL capstone innovation application for real-time culinary inventory and spoilage control.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" style={{ colorScheme: "dark" }} className={dmSans.variable}>
      <body>
        <Providers>
          <div className="flex min-h-svh w-full bg-background">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col bg-background">
              <Header />
              <main className="mx-auto w-full max-w-[1344px] flex-1 bg-muted/50 px-3 py-6 sm:px-6 lg:px-8 lg:py-8">
                {children}
              </main>
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
