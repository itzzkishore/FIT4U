"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { signIn, signOut, useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  MessageSquarePlus,
  User,
  Dumbbell,
  LineChart,
  Lightbulb,
  Settings,
  Moon,
  Sun,
  LogOut,
  LogIn,
  PanelLeftClose,
  PanelLeft,
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  X,
} from "lucide-react";
import {
  getUserChats,
  deleteChat,
  renameChat,
  type ChatSummary,
} from "@/app/actions/chat";
import { hasUserProfile } from "@/app/actions/profile";

function groupChats(chats: ChatSummary[]) {
  const now = new Date();
  const groups: Record<string, ChatSummary[]> = {
    Today: [],
    Yesterday: [],
    "Last 7 Days": [],
    Older: [],
  };
  chats.forEach((chat) => {
    const diffDays =
      (now.getTime() - new Date(chat.updated_at).getTime()) /
      (1000 * 60 * 60 * 24);
    if (diffDays < 1) groups["Today"].push(chat);
    else if (diffDays < 2) groups["Yesterday"].push(chat);
    else if (diffDays < 7) groups["Last 7 Days"].push(chat);
    else groups["Older"].push(chat);
  });
  return Object.entries(groups).filter(([, v]) => v.length > 0);
}

function ChatItem({
  chat,
  isActive,
  onDeleted,
  onRenamed,
}: {
  chat: ChatSummary;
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

  React.useEffect(() => {
    setRenameValue(chat.title);
  }, [chat.title]);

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
    const res = await deleteChat(chat.id);
    if (!res.error) {
      onDeleted(chat.id);
      if (isActive) router.push("/");
    }
    setBusy(false);
  }

  async function handleRename() {
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === chat.title) {
      setRenaming(false);
      setRenameValue(chat.title);
      return;
    }
    setBusy(true);
    const res = await renameChat(chat.id, trimmed);
    if (!res.error) {
      onRenamed(chat.id, trimmed);
    }
    setRenaming(false);
    setBusy(false);
  }

  return (
    <div className="relative group/item" ref={menuRef}>
      {renaming ? (
        <div className="flex items-center gap-1 px-2 py-1">
          <input
            ref={inputRef}
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            maxLength={80}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleRename();
              if (e.key === "Escape") {
                setRenaming(false);
                setRenameValue(chat.title);
              }
            }}
            className="flex-1 min-w-0 text-xs bg-secondary border border-border rounded-md px-2 py-1 focus:outline-none focus:border-foreground/40"
          />
          <button
            onClick={handleRename}
            className="text-foreground hover:opacity-70 p-1"
            aria-label="Save title"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => {
              setRenaming(false);
              setRenameValue(chat.title);
            }}
            className="text-muted-foreground hover:text-foreground p-1"
            aria-label="Cancel rename"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <Link
          href={`/chat/${chat.id}`}
          className={cn(
            "flex items-center w-full rounded-lg transition-colors px-2.5 py-1.5 text-[13px] pr-8",
            isActive
              ? "bg-secondary text-foreground font-medium"
              : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
            busy && "opacity-50 pointer-events-none"
          )}
        >
          <span className="truncate">{chat.title}</span>
        </Link>
      )}

      {!renaming && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setMenuOpen((v) => !v);
          }}
          aria-label="Chat options"
          className={cn(
            "absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded-md transition-opacity",
            "text-muted-foreground hover:text-foreground hover:bg-secondary",
            menuOpen ? "opacity-100" : "opacity-0 group-hover/item:opacity-100"
          )}
        >
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>
      )}

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ duration: 0.1 }}
            className="absolute right-0 top-full mt-1 z-50 w-36 bg-popover border border-border rounded-lg shadow-lg overflow-hidden py-1"
          >
            <button
              onClick={() => {
                setMenuOpen(false);
                setRenaming(true);
              }}
              className="flex items-center w-full px-3 py-1.5 text-xs hover:bg-secondary transition-colors gap-2 text-foreground"
            >
              <Pencil className="w-3.5 h-3.5 text-muted-foreground" /> Rename
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center w-full px-3 py-1.5 text-xs hover:bg-destructive/10 transition-colors gap-2 text-destructive"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { data: session, status } = useSession();

  const [mounted, setMounted] = React.useState(false);
  const [hasProfile, setHasProfile] = React.useState(false);
  const [isCheckingProfile, setIsCheckingProfile] = React.useState(true);
  const [pastChats, setPastChats] = React.useState<ChatSummary[]>([]);
  const [chatsLoading, setChatsLoading] = React.useState(true);
  // Safe SSR initial value to prevent hydration mismatch
  const [isOpen, setIsOpen] = React.useState(true);

  React.useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("sidebarOpen");
    if (saved === "false") {
      setIsOpen(false);
    }
  }, []);

  const toggleSidebar = (open: boolean) => {
    setIsOpen(open);
    localStorage.setItem("sidebarOpen", String(open));
  };

  React.useEffect(() => {
    let active = true;

    async function syncSidebarData() {
      if (status === "loading") return;

      if (status === "unauthenticated" || !session?.user?.id) {
        if (!active) return;
        setHasProfile(false);
        setIsCheckingProfile(false);
        setPastChats([]);
        setChatsLoading(false);
        return;
      }

      const [profileRes, chatsRes] = await Promise.all([
        hasUserProfile(),
        getUserChats(),
      ]);

      if (!active) return;
      setHasProfile(profileRes.hasProfile);
      setIsCheckingProfile(false);
      setPastChats(chatsRes.chats || []);
      setChatsLoading(false);
    }

    syncSidebarData();
    return () => {
      active = false;
    };
  }, [session, status, pathname]);

  const allRoutes = [
    { label: "Coach", icon: MessageSquarePlus, href: "/" },
    { label: "Onboarding", icon: User, href: "/onboarding" },
    { label: "Workouts", icon: Dumbbell, href: "/workouts" },
    { label: "Progress", icon: LineChart, href: "/progress" },
    { label: "Tips", icon: Lightbulb, href: "/tips" },
    { label: "Settings", icon: Settings, href: "/settings" },
  ];

  const routes = allRoutes.filter(
    (r) => r.label !== "Onboarding" || (!isCheckingProfile && !hasProfile)
  );
  const groupedChats = groupChats(pastChats);

  const isDark = resolvedTheme === "dark";

  return (
    <aside
      className={cn(
        "relative h-full flex-shrink-0 bg-card border-r border-border overflow-hidden",
        mounted ? "transition-[width] duration-200 ease-out" : ""
      )}
      style={{ width: isOpen ? 248 : 60 }}
    >
      {/* Expanded Sidebar */}
      <div
        aria-hidden={!isOpen}
        className="absolute inset-0 flex flex-col w-[248px] py-4 px-3 transition-opacity duration-150"
        style={{
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? "auto" : "none",
        }}
      >
        {/* Wordmark + Collapse */}
        <div className="flex items-center justify-between px-2 mb-6 select-none">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-primary inline-block" />
            <span className="text-lg font-bold tracking-tight text-foreground font-[family-name:var(--font-heading)]">
              FIT4U
            </span>
          </Link>
          <button
            onClick={() => toggleSidebar(false)}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto space-y-0.5 pr-0.5 custom-scrollbar">
          {routes.map((route) => {
            const isActive =
              route.href === "/"
                ? pathname === "/"
                : pathname.startsWith(route.href);
            return (
              <Link
                key={route.href}
                href={route.href}
                className={cn(
                  "relative flex items-center gap-2.5 w-full rounded-lg px-2.5 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-secondary text-foreground font-medium"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                )}
              >
                {isActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-primary" />
                )}
                <route.icon className="h-4 w-4 shrink-0" />
                <span>{route.label}</span>
              </Link>
            );
          })}

          {/* Chat History */}
          {session?.user && (
            <div className="pt-6 mt-4 border-t border-border">
              {chatsLoading ? (
                <div className="space-y-2 px-2">
                  <div className="h-2.5 w-16 bg-secondary rounded animate-pulse mb-3" />
                  {[85, 65, 74].map((w, i) => (
                    <div
                      key={i}
                      className="h-6 bg-secondary/70 rounded animate-pulse"
                      style={{ width: `${w}%` }}
                    />
                  ))}
                </div>
              ) : pastChats.length === 0 ? (
                <p className="px-2.5 text-xs text-muted-foreground">
                  No conversations yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {groupedChats.map(([group, chats]) => (
                    <div key={group}>
                      <p className="px-2.5 mb-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
                        {group}
                      </p>
                      <div className="space-y-0.5">
                        {chats.map((chat) => (
                          <ChatItem
                            key={chat.id}
                            chat={chat}
                            isActive={pathname === `/chat/${chat.id}`}
                            onDeleted={(id) =>
                              setPastChats((prev) =>
                                prev.filter((c) => c.id !== id)
                              )
                            }
                            onRenamed={(id, t) =>
                              setPastChats((prev) =>
                                prev.map((c) =>
                                  c.id === id ? { ...c, title: t } : c
                                )
                              )
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Bottom controls */}
        <div className="mt-auto pt-3 border-t border-border space-y-1.5">
          {mounted && (
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground transition-colors"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4" /> Light mode
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" /> Dark mode
                </>
              )}
            </button>
          )}

          {status === "loading" ? (
            <div className="px-2.5 py-2 text-xs text-muted-foreground animate-pulse">
              Loading account...
            </div>
          ) : session?.user ? (
            <div className="flex items-center justify-between gap-2 px-2 py-2 rounded-lg bg-secondary/50 border border-border">
              <div className="flex items-center gap-2.5 min-w-0">
                {session.user.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || "User avatar"}
                    width={28}
                    height={28}
                    className="w-7 h-7 rounded-full border border-border shrink-0"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">
                    {session.user.name?.[0] || "U"}
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold truncate text-foreground">
                    {session.user.name}
                  </span>
                  <span className="text-[11px] text-muted-foreground truncate">
                    {session.user.email}
                  </span>
                </div>
              </div>
              <button
                onClick={() => signOut()}
                className="p-1.5 text-muted-foreground hover:text-destructive transition-colors shrink-0"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => signIn("google")}
              className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all"
            >
              <LogIn className="w-4 h-4" /> Sign in with Google
            </button>
          )}
        </div>
      </div>

      {/* Collapsed Icon Rail */}
      <div
        aria-hidden={isOpen}
        className="absolute inset-0 flex flex-col w-[60px] py-4 items-center gap-1 transition-opacity duration-150"
        style={{
          opacity: isOpen ? 0 : 1,
          pointerEvents: isOpen ? "none" : "auto",
        }}
      >
        <button
          onClick={() => toggleSidebar(true)}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors mb-4"
          title="Expand sidebar"
          aria-label="Expand sidebar"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        {routes.map((route) => {
          const isActive =
            route.href === "/"
              ? pathname === "/"
              : pathname.startsWith(route.href);
          return (
            <Link
              key={route.href}
              href={route.href}
              title={route.label}
              className={cn(
                "relative p-2 rounded-lg transition-colors",
                isActive
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              )}
            >
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-primary" />
              )}
              <route.icon className="w-4 h-4" />
            </Link>
          );
        })}

        <div className="flex-1" />

        {mounted && (
          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            title={isDark ? "Light mode" : "Dark mode"}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        )}

        {session?.user ? (
          <button
            onClick={() => signOut()}
            title="Sign out"
            className="mt-1 p-0.5 rounded-full border border-border hover:border-destructive transition-colors"
          >
            {session.user.image ? (
              <Image
                src={session.user.image}
                alt={session.user.name || "User avatar"}
                width={28}
                height={28}
                className="w-7 h-7 rounded-full"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                {session.user.name?.[0] || "U"}
              </div>
            )}
          </button>
        ) : (
          <button
            onClick={() => signIn("google")}
            title="Sign in with Google"
            className="mt-1 p-2 rounded-lg bg-primary text-primary-foreground hover:brightness-95 transition-all"
          >
            <LogIn className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
}
