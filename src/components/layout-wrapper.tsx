"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { MobileNav } from "@/components/mobile-nav";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isLandingOrOnboarding = pathname === "/onboarding";

    return (
        <div className="flex h-[100dvh] overflow-hidden bg-background">
            {/* Desktop Sidebar — Rendered once in layout to stay "still" */}
            {!isLandingOrOnboarding && (
                <div className="hidden md:flex h-full flex-shrink-0">
                    <Sidebar />
                </div>
            )}
            
            {/* Main Content Area */}
            <main className="flex-1 h-full w-full relative overflow-hidden">
                {children}
            </main>
            <MobileNav />
        </div>
    );
}
