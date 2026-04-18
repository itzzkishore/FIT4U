"use client";

import { useEffect, useState, use } from "react";
import { useChat } from "@ai-sdk/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ChatArea } from "@/components/chat-area";
import { BottomInput } from "@/components/bottom-input";
import { Loader2 } from "lucide-react";
import { getChatById } from "@/app/actions/chat";

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isInitializing, setIsInitializing] = useState(true);

  const { messages, input, handleInputChange, handleSubmit, isLoading, stop, append, setMessages } = useChat({
    id: id,
    body: { id: id },
    streamProtocol: "text",
  });

  useEffect(() => {
    // Wait until session status is resolved
    if (status === "loading") return;

    // Redirect unauthenticated users to home
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }

    async function fetchHistory() {
      try {
        const { chat, error } = await getChatById(id);
        if (chat?.messages) {
          const parsedMsgs = typeof chat.messages === "string"
            ? JSON.parse(chat.messages)
            : chat.messages;
          setMessages(parsedMsgs);
        } else if (error) {
          console.warn("Could not load chat history:", error);
          // Don't crash — just show an empty chat with this ID
        }
      } catch (err) {
        console.error("Error loading chat:", err);
      } finally {
        setIsInitializing(false);
      }
    }

    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, status]);

  return (
    <div className="flex flex-col h-full w-full relative">
      {isInitializing || status === "loading" ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : (
        <>
          <ChatArea messages={messages} isLoading={isLoading} append={append} />
          <BottomInput
            input={input}
            handleInputChange={handleInputChange}
            handleSubmit={handleSubmit}
            isLoading={isLoading}
            stop={stop}
          />
        </>
      )}
    </div>
  );
}
