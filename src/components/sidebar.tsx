"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { signIn, signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { createClient } from "@supabase/supabase-js";
import {
    MessageSquarePlus,
    User,
    Activity,
    LineChart,
    Lightbulb,
    Settings,
    Moon,
    Sun,
    Dumbbell,
    LogOut,
    LogIn,
    MessageSquare
} from "lucide-react";
import { getUserChats } from "@/app/actions/chat";

// Client-side supabase instance
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export function Sidebar() {
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const { data: session, status } = useSession();
    const [mounted, setMounted] = React.useState(false);
    const [hasProfile, setHasProfile] = React.useState<boolean>(false);
    const [isCheckingProfile, setIsCheckingProfile] = React.useState<boolean>(true);
    const [pastChats, setPastChats] = React.useState<{id: string, title: string, updated_at: string}[]>([]);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    // Check if the user has completed their profile
    React.useEffect(() => {
        async function checkProfile() {
            // Instantly resolve for unauthenticated users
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
        { label: "New Chat", icon: MessageSquarePlus, href: "/", color: "text-primary" },
        { label: "Onboarding", icon: User, href: "/onboarding", color: "text-zinc-500" },
        { label: "Workout Plans", icon: Activity, href: "/workouts", color: "text-zinc-500" },
        { label: "Progress Tracker", icon: LineChart, href: "/progress", color: "text-zinc-500" },
        { label: "Fitness Tips", icon: Lightbulb, href: "/tips", color: "text-accent" },
        { label: "Settings", icon: Settings, href: "/settings", color: "text-zinc-500" },
    ];

    // Hide the Onboarding menu if the user has already set up their profile, or we are still checking
    const routes = allRoutes.filter(route => {
        if (route.label === "Onboarding") {
            // Only show Onboarding if we are DONE checking AND they DO NOT have a profile
            return !isCheckingProfile && !hasProfile;
        }
        return true;
    });

    return (
        <div className="flex flex-col h-full bg-card border-r border-border text-card-foreground w-[260px] py-4 px-3">
            {/* Brand */}
            <div className="flex items-center pl-2 mb-8 select-none">
                <div className="bg-primary/10 p-2 rounded-xl mr-3">
                    <Dumbbell className="w-6 h-6 text-primary" />
                </div>
                <h1 className="text-2xl font-bold tracking-tighter bg-gradient-to-br from-primary to-accent text-transparent bg-clip-text">
                    FIT4U
                </h1>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 overflow-y-auto space-y-1 pr-2 custom-scrollbar">
                {routes.map((route) => {
                    const isActive = pathname === route.href;
                    return (
                        <Link
                            key={route.href}
                            href={route.href}
                            className={cn(
                                "group flex items-center w-full justify-start font-medium cursor-pointer rounded-xl transition-all duration-200 p-3",
                                isActive
                                    ? "bg-secondary text-secondary-foreground"
                                    : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                            )}
                        >
                            <div className={cn("flex items-center flex-1", route.color)}>
                                <route.icon className={cn("h-5 w-5 mr-3", isActive ? "" : "opacity-80 group-hover:opacity-100")} />
                                {route.label}
                            </div>
                            {isActive && (
                                <motion.div
                                    layoutId="sidebar-active-pill"
                                    className="w-1.5 h-1.5 rounded-full bg-primary"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                        </Link>
                    );
                })}

                {/* Chat History Section */}
                {session?.user && pastChats.length > 0 && (
                    <div className="mt-6 mb-2">
                        <div className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            Recent Chats
                        </div>
                        <div className="space-y-1">
                            {pastChats.map((chat) => (
                                <Link
                                    key={chat.id}
                                    href={`/chat/${chat.id}`}
                                    className={cn(
                                        "group flex items-center w-full justify-start font-medium cursor-pointer rounded-xl transition-all duration-200 p-2.5 text-sm",
                                        pathname === `/chat/${chat.id}`
                                            ? "bg-primary/10 text-primary"
                                            : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                                    )}
                                >
                                    <MessageSquare className="h-4 w-4 mr-3 opacity-60 group-hover:opacity-100 flex-shrink-0" />
                                    <span className="truncate">{chat.title}</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Actions */}
            <div className="mt-auto pt-4 border-t border-border space-y-2">
                
                {/* Auth Section */}
                {status === "loading" ? (
                    <div className="p-3 text-sm text-muted-foreground animate-pulse">Loading auth...</div>
                ) : session?.user ? (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-secondary/30 border border-border">
                        <div className="flex items-center space-x-3 overflow-hidden">
                            {session.user.image ? (
                                <img src={session.user.image} alt="Avatar" className="w-8 h-8 rounded-full border border-border" />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                                    {session.user.name?.[0] || "U"}
                                </div>
                            )}
                            <div className="flex flex-col truncate">
                                <span className="text-sm font-semibold truncate">{session.user.name}</span>
                                <span className="text-xs text-muted-foreground truncate">{session.user.email}</span>
                            </div>
                        </div>
                        <button 
                            onClick={() => signOut()} 
                            className="p-2 text-muted-foreground hover:text-destructive transition-colors ml-1"
                            title="Sign Out"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => signIn("google")}
                        className="flex items-center w-full justify-start p-3 rounded-xl transition-colors bg-primary/10 text-primary hover:bg-primary/20 font-medium"
                    >
                        <LogIn className="w-5 h-5 mr-3" /> Sign in with Google
                    </button>
                )}

                {mounted && (
                    <button
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        className="flex items-center w-full justify-start p-3 rounded-xl transition-colors hover:bg-secondary/50 text-muted-foreground hover:text-foreground font-medium"
                    >
                        {theme === "dark" ? (
                            <>
                                <Sun className="w-5 h-5 mr-3 text-orange-400" /> Light Mode
                            </>
                        ) : (
                            <>
                                <Moon className="w-5 h-5 mr-3 text-indigo-400" /> Dark Mode
                            </>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}
