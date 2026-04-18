"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { signIn, signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { createClient } from "@supabase/supabase-js";
import {
    MessageSquarePlus, User, Activity, LineChart, Lightbulb,
    Settings, Moon, Sun, Dumbbell, LogOut, LogIn, MessageSquare,
    PanelLeftClose, PanelLeft, MoreHorizontal, Pencil, Trash2, Share2, Check, X,
} from "lucide-react";
import { getUserChats, deleteChat, renameChat } from "@/app/actions/chat";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Chat = { id: string; title: string; updated_at: string };

function groupChats(chats: Chat[]) {
    const now = new Date();
    const groups: Record<string, Chat[]> = { Today: [], Yesterday: [], "Last 7 Days": [], "Older": [] };
    chats.forEach(chat => {
        const diffDays = (now.getTime() - new Date(chat.updated_at).getTime()) / (1000 * 60 * 60 * 24);
        if (diffDays < 1) groups["Today"].push(chat);
        else if (diffDays < 2) groups["Yesterday"].push(chat);
        else if (diffDays < 7) groups["Last 7 Days"].push(chat);
        else groups["Older"].push(chat);
    });
    return Object.entries(groups).filter(([, v]) => v.length > 0);
}

// ─── Chat Item with context menu ─────────────────────────────────────────────
function ChatItem({
    chat, isActive, onDeleted, onRenamed,
}: {
    chat: Chat;
    isActive: boolean;
    onDeleted: (id: string) => void;
    onRenamed: (id: string, title: string) => void;
}) {
    const router = useRouter();
    const [menuOpen, setMenuOpen] = React.useState(false);
    const [renaming, setRenaming] = React.useState(false);
    const [renameValue, setRenameValue] = React.useState(chat.title);
    const [busy, setBusy] = React.useState(false);
    const menuRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);

    // Close menu when clicking outside
    React.useEffect(() => {
        function handler(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    React.useEffect(() => {
        if (renaming) inputRef.current?.focus();
    }, [renaming]);

    async function handleDelete() {
        setMenuOpen(false);
        setBusy(true);
        await deleteChat(chat.id);
        onDeleted(chat.id);
        if (isActive) router.push("/");
        setBusy(false);
    }

    async function handleRename() {
        if (!renameValue.trim() || renameValue === chat.title) { setRenaming(false); return; }
        setBusy(true);
        await renameChat(chat.id, renameValue.trim());
        onRenamed(chat.id, renameValue.trim());
        setRenaming(false);
        setBusy(false);
    }

    function handleShare() {
        setMenuOpen(false);
        navigator.clipboard.writeText(`${window.location.origin}/chat/${chat.id}`);
    }

    return (
        <div className="relative group/item" ref={menuRef}>
            {renaming ? (
                <div className="flex items-center gap-1 px-2 py-1.5">
                    <input
                        ref={inputRef}
                        value={renameValue}
                        onChange={e => setRenameValue(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") setRenaming(false); }}
                        className="flex-1 text-sm bg-secondary/60 border border-border rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <button onClick={handleRename} className="text-primary hover:text-primary/80 p-1"><Check className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setRenaming(false)} className="text-muted-foreground hover:text-foreground p-1"><X className="w-3.5 h-3.5" /></button>
                </div>
            ) : (
                <Link
                    href={`/chat/${chat.id}`}
                    className={cn(
                        "flex items-center w-full cursor-pointer rounded-lg transition-all duration-150 px-2 py-1.5 text-sm pr-8",
                        isActive
                            ? "bg-secondary text-foreground font-medium"
                            : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground",
                        busy && "opacity-50 pointer-events-none"
                    )}
                >
                    <MessageSquare className="h-3.5 w-3.5 mr-2.5 opacity-50 flex-shrink-0" />
                    <span className="truncate">{chat.title}</span>
                </Link>
            )}

            {/* ⋯ Options button — visible on hover OR when menu is open */}
            {!renaming && (
                <button
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen(v => !v); }}
                    className={cn(
                        "absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-md transition-all",
                        "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
                        menuOpen ? "opacity-100" : "opacity-0 group-hover/item:opacity-100"
                    )}
                >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                </button>
            )}

            {/* Dropdown Menu */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: -4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: -4 }}
                        transition={{ duration: 0.12 }}
                        className="absolute left-0 top-full mt-1 z-50 w-44 bg-popover border border-border rounded-xl shadow-xl overflow-hidden"
                    >
                        <button onClick={handleShare} className="flex items-center w-full px-3 py-2 text-sm hover:bg-secondary/60 transition-colors gap-2.5 text-foreground">
                            <Share2 className="w-4 h-4 text-muted-foreground" /> Share link
                        </button>
                        <button onClick={() => { setMenuOpen(false); setRenaming(true); }} className="flex items-center w-full px-3 py-2 text-sm hover:bg-secondary/60 transition-colors gap-2.5 text-foreground">
                            <Pencil className="w-4 h-4 text-muted-foreground" /> Rename
                        </button>
                        <div className="border-t border-border/50" />
                        <button onClick={handleDelete} className="flex items-center w-full px-3 py-2 text-sm hover:bg-destructive/10 transition-colors gap-2.5 text-destructive">
                            <Trash2 className="w-4 h-4" /> Delete
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─── Main Sidebar ─────────────────────────────────────────────────────────────
export function Sidebar() {
    const pathname = usePathname();
    const { theme, setTheme } = useTheme();
    const { data: session, status } = useSession();
    const [mounted, setMounted] = React.useState(false);
    const [hasProfile, setHasProfile] = React.useState(false);
    const [isCheckingProfile, setIsCheckingProfile] = React.useState(true);
    const [pastChats, setPastChats] = React.useState<Chat[]>([]);
    const [chatsLoading, setChatsLoading] = React.useState(true);
    // Read saved state synchronously on first render — no flicker
    const [isOpen, setIsOpen] = React.useState<boolean>(() => {
        if (typeof window === 'undefined') return true;
        const saved = localStorage.getItem('sidebarOpen');
        return saved !== null ? saved === 'true' : true;
    });

    React.useEffect(() => { setMounted(true); }, []);

    const toggleSidebar = (open: boolean) => {
        setIsOpen(open);
        localStorage.setItem('sidebarOpen', String(open));
    };

    React.useEffect(() => {
        async function checkProfile() {
            if (status === "unauthenticated" || !session?.user?.id) {
                setHasProfile(false); setIsCheckingProfile(false); setChatsLoading(false); return;
            }
            try {
                const { data, error } = await supabase.from("user_profiles").select("id").eq("user_id", session.user.id).single();
                if (error && error.code !== "PGRST116") throw error;
                setHasProfile(!!data);
            } catch { setHasProfile(false); }
            finally { setIsCheckingProfile(false); }
        }
        async function fetchHistory() {
            if (!session?.user?.id) { setChatsLoading(false); return; }
            const { chats } = await getUserChats();
            if (chats) setPastChats(chats);
            setChatsLoading(false);
        }
        if (status !== "loading") { checkProfile(); fetchHistory(); }
    }, [session, status]);

    const allRoutes = [
        { label: "New Chat", icon: MessageSquarePlus, href: "/", color: "text-primary" },
        { label: "Onboarding", icon: User, href: "/onboarding", color: "text-zinc-500" },
        { label: "Workout Plans", icon: Activity, href: "/workouts", color: "text-zinc-500" },
        { label: "Progress Tracker", icon: LineChart, href: "/progress", color: "text-zinc-500" },
        { label: "Fitness Tips", icon: Lightbulb, href: "/tips", color: "text-accent" },
        { label: "Settings", icon: Settings, href: "/settings", color: "text-zinc-500" },
    ];
    const routes = allRoutes.filter(r => r.label !== "Onboarding" || (!isCheckingProfile && !hasProfile));
    const groupedChats = groupChats(pastChats);


    return (
        <div
            className="relative h-full flex-shrink-0 bg-card border-r border-border overflow-hidden transition-[width] duration-200 ease-in-out"
            style={{ width: isOpen ? 260 : 60 }}
        >
            {/* ── Full sidebar (fades out when closed) ── */}
            <div
                className="absolute inset-0 flex flex-col w-[260px] py-4 px-3 transition-opacity duration-150"
                style={{ opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? "auto" : "none" }}
            >
                {/* Brand + Toggle */}
                <div className="flex items-center justify-between pl-2 mb-8 select-none">
                    <div className="flex items-center">
                        <div className="bg-primary/10 p-2 rounded-xl mr-3"><Dumbbell className="w-6 h-6 text-primary" /></div>
                        <h1 className="text-2xl font-bold tracking-tighter bg-gradient-to-br from-primary to-accent text-transparent bg-clip-text">FIT4U</h1>
                    </div>
                    <button onClick={() => toggleSidebar(false)} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors">
                        <PanelLeftClose className="w-5 h-5" />
                    </button>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                    {routes.map((route) => {
                        const isActive = pathname === route.href;
                        return (
                            <Link key={route.href} href={route.href} className={cn("group flex items-center w-full justify-start font-medium cursor-pointer rounded-xl transition-all duration-200 p-3", isActive ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground")}>
                                <div className={cn("flex items-center flex-1", route.color)}>
                                    <route.icon className={cn("h-5 w-5 mr-3", isActive ? "" : "opacity-80 group-hover:opacity-100")} />
                                    {route.label}
                                </div>
                                {isActive && <motion.div layoutId="sidebar-active-pill" className="w-1.5 h-1.5 rounded-full bg-primary" initial={false} transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
                            </Link>
                        );
                    })}

                    {/* Chat History */}
                    {session?.user && (
                        <div className="mt-6">
                            {chatsLoading ? (
                                <div className="space-y-2 px-1">
                                    <div className="h-3 w-20 bg-secondary/60 rounded animate-pulse mb-3" />
                                    {[80, 60, 72].map((w, i) => <div key={i} className="h-8 bg-secondary/40 rounded-lg animate-pulse" style={{ width: `${w}%` }} />)}
                                </div>
                            ) : pastChats.length === 0 ? (
                                <p className="px-3 py-2 text-sm text-muted-foreground italic">No recent chats yet.</p>
                            ) : (
                                <div className="space-y-4">
                                    {groupedChats.map(([group, chats]) => (
                                        <div key={group}>
                                            <p className="px-2 mb-1 text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-widest">{group}</p>
                                            <div className="space-y-0.5">
                                                {chats.map(chat => (
                                                    <ChatItem
                                                        key={chat.id}
                                                        chat={chat}
                                                        isActive={pathname === `/chat/${chat.id}`}
                                                        onDeleted={(id) => setPastChats(prev => prev.filter(c => c.id !== id))}
                                                        onRenamed={(id, t) => setPastChats(prev => prev.map(c => c.id === id ? { ...c, title: t } : c))}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Bottom */}
                <div className="mt-auto pt-4 border-t border-border space-y-2">
                    {status === "loading" ? (
                        <div className="p-3 text-sm text-muted-foreground animate-pulse">Loading...</div>
                    ) : session?.user ? (
                        <div className="flex items-center justify-between p-2 rounded-xl bg-secondary/30 border border-border">
                            <div className="flex items-center space-x-3 overflow-hidden">
                                {session.user.image ? <img src={session.user.image} alt="Avatar" className="w-8 h-8 rounded-full border border-border" /> : <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">{session.user.name?.[0] || "U"}</div>}
                                <div className="flex flex-col truncate">
                                    <span className="text-sm font-semibold truncate">{session.user.name}</span>
                                    <span className="text-xs text-muted-foreground truncate">{session.user.email}</span>
                                </div>
                            </div>
                            <button onClick={() => signOut()} className="p-2 text-muted-foreground hover:text-destructive transition-colors ml-1"><LogOut className="w-4 h-4" /></button>
                        </div>
                    ) : (
                        <button onClick={() => signIn("google")} className="flex items-center w-full justify-start p-3 rounded-xl transition-colors bg-primary/10 text-primary hover:bg-primary/20 font-medium"><LogIn className="w-5 h-5 mr-3" /> Sign in with Google</button>
                    )}
                    {mounted && (
                        <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="flex items-center w-full justify-start p-3 rounded-xl transition-colors hover:bg-secondary/50 text-muted-foreground hover:text-foreground font-medium">
                            {theme === "dark" ? <><Sun className="w-5 h-5 mr-3 text-orange-400" /> Light Mode</> : <><Moon className="w-5 h-5 mr-3 text-indigo-400" /> Dark Mode</>}
                        </button>
                    )}
                </div>
            </div>

            {/* ── Mini icon rail (fades in when closed) ── */}
            <div
                className="absolute inset-0 flex flex-col w-[60px] py-4 items-center gap-1 transition-opacity duration-150"
                style={{ opacity: isOpen ? 0 : 1, pointerEvents: isOpen ? "none" : "auto" }}
            >
                <button onClick={() => toggleSidebar(true)} className="p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors mb-3 group relative">
                    <PanelLeft className="w-5 h-5" />
                    <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium bg-popover border border-border rounded-md shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">Open sidebar</span>
                </button>

                {routes.map((route) => {
                    const isActive = pathname === route.href;
                    return (
                        <Link key={route.href} href={route.href} className={cn("p-2.5 rounded-xl transition-all duration-150 group relative", isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground")}>
                            <route.icon className={cn("w-5 h-5", route.color, isActive ? "opacity-100" : "opacity-70 group-hover:opacity-100")} />
                            <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium bg-popover border border-border rounded-md shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                                {route.label}
                            </span>
                        </Link>
                    );
                })}

                <div className="flex-1" />

                {mounted && (
                    <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors group relative">
                        {theme === "dark" ? <Sun className="w-5 h-5 text-orange-400" /> : <Moon className="w-5 h-5 text-indigo-400" />}
                        <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium bg-popover border border-border rounded-md shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                            {theme === "dark" ? "Light Mode" : "Dark Mode"}
                        </span>
                    </button>
                )}

                {session?.user && (
                    <button onClick={() => signOut()} className="mt-1 p-1 rounded-full border border-border hover:border-destructive transition-colors group relative">
                        {session.user.image ? <img src={session.user.image} alt="Avatar" className="w-8 h-8 rounded-full" /> : <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">{session.user.name?.[0] || "U"}</div>}
                        <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-medium bg-popover border border-border rounded-md shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                            Sign out
                        </span>
                    </button>
                )}
            </div>
        </div>
    );
}
