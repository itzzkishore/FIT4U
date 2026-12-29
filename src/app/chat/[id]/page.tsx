"use client";

import { useEffect, useState, use } from "react";
import { useChat } from "@ai-sdk/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ChatArea } from "@/components/chat-area";
import { BottomInput } from "@/components/bottom-input";
import { Loader2, MessageSquarePlus } from "lucide-react";
import { getChatById } from "@/app/actions/chat";

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { status } = useSession();
  const router = useRouter();
  const [isInitializing, setIsInitializing] = useState(true);
  const [notFoundError, setNotFoundError] = useState<string | null>(null);

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    stop,
    append,
    setMessages,
  } = useChat({
    id,
    body: { id },
    streamProtocol: "text",
  });

  useEffect(() => {
    let active = true;

    if (status === "loading") return;

    if (status === "unauthenticated") {
      router.push("/");
      return;
    }

    async function fetchHistory() {
      try {
        const { chat, error } = await getChatById(id);
        if (!active) return;

        if (chat?.messages) {
          const parsedMsgs =
            typeof chat.messages === "string"
              ? JSON.parse(chat.messages)
              : chat.messages;
          setMessages(parsedMsgs);
          setNotFoundError(null);
        } else if (error) {
          setNotFoundError(error);
        }
      } catch (err) {
        console.error("Error loading chat:", err);
        if (active) setNotFoundError("Could not load this conversation.");
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    fetchHistory();

    return () => {
      active = false;
    };
  }, [id, status, router, setMessages]);

  if (isInitializing || status === "loading") {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
      </div>
    );
  }

  if (notFoundError && messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center space-y-4">
        <h2 className="text-2xl font-bold text-foreground">Conversation unavailable</h2>
        <p className="text-sm text-muted-foreground max-w-sm">{notFoundError}</p>
        <button
          onClick={() => router.push("/")}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:brightness-95 transition-all"
        >
          <MessageSquarePlus className="w-4 h-4" />
          Start new chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full relative">
      <ChatArea messages={messages} isLoading={isLoading} append={append} />
      <BottomInput
        input={input}
        handleInputChange={handleInputChange}
        handleSubmit={handleSubmit}
        isLoading={isLoading}
        stop={stop}
      />
    </div>
  );
}
