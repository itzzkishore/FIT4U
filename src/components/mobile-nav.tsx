"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { createClient } from "@supabase/supabase-js";
import { cn } from "@/lib/utils";
import {
    MessageSquarePlus,
    User,
    Activity,
    LineChart,
    Lightbulb,
    Settings,
} from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export function MobileNav() {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const [hasProfile, setHasProfile] = React.useState<boolean>(false);
    const [isCheckingProfile, setIsCheckingProfile] = React.useState<boolean>(true);

    React.useEffect(() => {
        async function checkProfile() {
            if (status === "unauthenticated" || !session?.user?.id) {
                setHasProfile(false);
                setIsCheckingProfile(false);
                return;
            }
            try {
                const { data, error } = await supabase
                    .from("user_profiles")
                    .select("id")
                    .eq("user_id", session.user.id)
                    .single();
                
                if (error && error.code !== "PGRST116") throw error;
                
                setHasProfile(!!data);
            } catch (err) {
                console.error("Failed to check profile status:", err);
                setHasProfile(false); 
            } finally {
                setIsCheckingProfile(false);
            }
        }
        
        if (status !== "loading") {
            checkProfile();
        }
    }, [session, status]);

    const allRoutes = [
        { label: "Chat", icon: MessageSquarePlus, href: "/", color: "text-primary" },
        { label: "Onboard", icon: User, href: "/onboarding", color: "text-zinc-500" },
        { label: "Plans", icon: Activity, href: "/workouts", color: "text-zinc-500" },
        { label: "Progress", icon: LineChart, href: "/progress", color: "text-zinc-500" },
        { label: "Tips", icon: Lightbulb, href: "/tips", color: "text-accent" },
        { label: "Settings", icon: Settings, href: "/settings", color: "text-zinc-500" },
    ];

    const routes = allRoutes.filter(route => {
        if (route.label === "Onboard") {
            return !isCheckingProfile && !hasProfile;
        }
        return true;
    });

    return (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t border-border pb-safe">
            <div className="flex items-center justify-around p-2">
                {routes.map((route) => {
                    const isActive = pathname === route.href;
                    return (
                        <Link
                            key={route.href}
                            href={route.href}
                            className={cn(
                                "flex flex-col items-center justify-center w-16 h-12 relative rounded-xl transition-all duration-200",
                                isActive ? "text-primary" : "text-muted-foreground hover:bg-secondary/50"
                            )}
                        >
                            <route.icon className={cn("h-5 w-5 mb-1", isActive ? route.color : "opacity-80")} />
                            <span className="text-[10px] font-medium leading-none">{route.label}</span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
