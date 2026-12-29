"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { MobileNav } from "@/components/mobile-nav";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isOnboarding = pathname === "/onboarding";

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-background">
      {!isOnboarding && (
        <div className="hidden md:flex h-full flex-shrink-0">
          <Sidebar />
        </div>
      )}

      <main className="flex-1 h-full w-full relative overflow-hidden flex flex-col">
        {children}
      </main>

      {!isOnboarding && <MobileNav />}
    </div>
  );
}
