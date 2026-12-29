"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  MessageSquarePlus,
  User,
  Dumbbell,
  LineChart,
  Lightbulb,
  Settings,
  History,
  X,
} from "lucide-react";
import { getUserChats, type ChatSummary } from "@/app/actions/chat";
import { hasUserProfile } from "@/app/actions/profile";

export function MobileNav() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [hasProfile, setHasProfile] = React.useState(false);
  const [isCheckingProfile, setIsCheckingProfile] = React.useState(true);
  const [pastChats, setPastChats] = React.useState<ChatSummary[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    async function syncData() {
      if (status === "loading") return;
      if (status === "unauthenticated" || !session?.user?.id) {
        if (!active) return;
        setHasProfile(false);
        setIsCheckingProfile(false);
        setPastChats([]);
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
    }

    syncData();
    return () => {
      active = false;
    };
  }, [session, status, pathname]);

  const allRoutes = [
    { label: "Coach", icon: MessageSquarePlus, href: "/" },
    { label: "Onboard", icon: User, href: "/onboarding" },
    { label: "Workouts", icon: Dumbbell, href: "/workouts" },
    { label: "Progress", icon: LineChart, href: "/progress" },
    { label: "Tips", icon: Lightbulb, href: "/tips" },
  ];

  const routes = allRoutes.filter((route) =>
    route.label === "Onboard" ? !isCheckingProfile && !hasProfile : true
  );

  return (
    <div className="md:hidden">
      {isHistoryOpen && (
        <div className="fixed inset-0 z-[60] bg-background flex flex-col p-4">
          <div className="flex justify-between items-center pb-4 border-b border-border">
            <h2 className="text-lg font-bold tracking-tight">History</h2>
            <button
              onClick={() => setIsHistoryOpen(false)}
              className="p-2 bg-secondary rounded-lg text-foreground"
              aria-label="Close history"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-3 space-y-1.5 custom-scrollbar">
            {pastChats.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground mt-10">
                No past conversations yet.
              </p>
            ) : (
              pastChats.map((chat) => (
                <Link
                  key={chat.id}
                  href={`/chat/${chat.id}`}
                  onClick={() => setIsHistoryOpen(false)}
                  className={cn(
                    "block px-3.5 py-3 rounded-xl border text-sm transition-colors",
                    pathname === `/chat/${chat.id}`
                      ? "bg-secondary border-primary/50 text-foreground font-medium"
                      : "bg-card border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className="truncate block">{chat.title}</span>
                </Link>
              ))
            )}
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-t border-border h-[64px]">
        <div className="flex items-center justify-around h-full px-1">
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
                  "flex flex-col items-center justify-center flex-1 h-full relative transition-colors",
                  isActive ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/4 right-1/4 h-[2px] bg-primary rounded-full" />
                )}
                <route.icon className="h-4 w-4 mb-1" />
                <span className="text-[10px] font-medium leading-none">
                  {route.label}
                </span>
              </Link>
            );
          })}

          {session?.user && pastChats.length > 0 && (
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="flex flex-col items-center justify-center flex-1 h-full text-muted-foreground"
            >
              <History className="h-4 w-4 mb-1" />
              <span className="text-[10px] font-medium leading-none">
                History
              </span>
            </button>
          )}

          <Link
            href="/settings"
            className={cn(
              "flex flex-col items-center justify-center flex-1 h-full relative transition-colors",
              pathname.startsWith("/settings")
                ? "text-foreground"
                : "text-muted-foreground"
            )}
          >
            {pathname.startsWith("/settings") && (
              <span className="absolute top-0 left-1/4 right-1/4 h-[2px] bg-primary rounded-full" />
            )}
            <Settings className="h-4 w-4 mb-1" />
            <span className="text-[10px] font-medium leading-none">
              Settings
            </span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
