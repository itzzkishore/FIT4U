"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import {
    MessageSquarePlus,
    User,
    Activity,
    LineChart,
    Lightbulb,
    Settings,
    Moon,
    Sun,
    Dumbbell
} from "lucide-react";

export function Sidebar() {
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    const routes = [
        { label: "New Chat", icon: MessageSquarePlus, href: "/", color: "text-primary" },
        { label: "Onboarding", icon: User, href: "/onboarding", color: "text-zinc-500" },
        { label: "Profile", icon: User, href: "/profile", color: "text-zinc-500" },
        { label: "Workout Plans", icon: Activity, href: "/workouts", color: "text-zinc-500" },
        { label: "Progress Tracker", icon: LineChart, href: "/progress", color: "text-zinc-500" },
        { label: "Fitness Tips", icon: Lightbulb, href: "/tips", color: "text-accent" },
        { label: "Settings", icon: Settings, href: "/settings", color: "text-zinc-500" },
    ];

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
            </div>

            {/* Bottom Actions */}
            <div className="mt-auto pt-4 border-t border-border">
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
