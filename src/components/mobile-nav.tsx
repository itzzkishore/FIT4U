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
    History,
    X,
    MessageSquare
} from "lucide-react";
import { getUserChats } from "@/app/actions/chat";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export function MobileNav() {
    const pathname = usePathname();
    const { data: session, status } = useSession();
    const [hasProfile, setHasProfile] = React.useState<boolean>(false);
    const [isCheckingProfile, setIsCheckingProfile] = React.useState<boolean>(true);
    const [pastChats, setPastChats] = React.useState<{id: string, title: string, updated_at: string}[]>([]);
    const [isHistoryOpen, setIsHistoryOpen] = React.useState(false);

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
        
        async function fetchHistory() {
            if (session?.user?.id) {
                const { chats } = await getUserChats();
                if (chats) setPastChats(chats);
            }
        }
        
        if (status !== "loading") {
            checkProfile();
            fetchHistory();
        }
    }, [session, status]);

    const allRoutes = [
        { label: "New", icon: MessageSquarePlus, href: "/", color: "text-primary" },
        // We will inject History conditionally later
        { label: "Onboard", icon: User, href: "/onboarding", color: "text-zinc-500" },
        { label: "Plans", icon: Activity, href: "/workouts", color: "text-zinc-500" },
        { label: "Progress", icon: LineChart, href: "/progress", color: "text-zinc-500" },
        { label: "Tips", icon: Lightbulb, href: "/tips", color: "text-accent" },
    ];

    const routes = allRoutes.filter(route => {
        if (route.label === "Onboard") {
            return !isCheckingProfile && !hasProfile;
        }
        return true;
    });

    return (
        <div className="md:hidden">
            {/* Full Screen History Overlay */}
            {isHistoryOpen && (
                <div className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-md flex flex-col p-4 animate-in fade-in zoom-in duration-200">
                    <div className="flex justify-between items-center mb-6 mt-4">
                        <h2 className="text-xl font-bold">Chat History</h2>
                        <button onClick={() => setIsHistoryOpen(false)} className="p-2 bg-secondary rounded-full">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto space-y-2">
                        {pastChats.length === 0 ? (
                            <div className="text-center text-muted-foreground mt-10">No past conversations found.</div>
                        ) : (
                            pastChats.map((chat) => (
                                <Link
                                    key={chat.id}
                                    href={`/chat/${chat.id}`}
                                    onClick={() => setIsHistoryOpen(false)}
                                    className={cn(
                                        "flex items-center p-4 rounded-xl border border-border/50 transition-colors",
                                        pathname === `/chat/${chat.id}` ? "bg-primary/10 border-primary/20" : "bg-card hover:bg-secondary/50"
                                    )}
                                >
                                    <MessageSquare className={cn("w-5 h-5 mr-3", pathname === `/chat/${chat.id}` ? "text-primary" : "text-muted-foreground")} />
                                    <div className="flex-1 truncate font-medium text-sm">{chat.title}</div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            )}

            <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t border-border pb-safe">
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
                    
                    {/* Inject History Button if there are past chats */}
                    {session?.user && pastChats.length > 0 && (
                        <button
                            onClick={() => setIsHistoryOpen(true)}
                            className="flex flex-col items-center justify-center w-16 h-12 relative rounded-xl transition-all duration-200 text-muted-foreground hover:bg-secondary/50"
                        >
                            <History className="h-5 w-5 mb-1 opacity-80" />
                            <span className="text-[10px] font-medium leading-none">History</span>
                        </button>
                    )}

                    {/* Settings is always at the end */}
                    <Link
                        href="/settings"
                        className={cn(
                            "flex flex-col items-center justify-center w-16 h-12 relative rounded-xl transition-all duration-200",
                            pathname === "/settings" ? "text-primary" : "text-muted-foreground hover:bg-secondary/50"
                        )}
                    >
                        <Settings className={cn("h-5 w-5 mb-1", pathname === "/settings" ? "text-primary" : "opacity-80")} />
                        <span className="text-[10px] font-medium leading-none">Settings</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
