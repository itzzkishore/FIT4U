"use client";

import { useChat } from "@ai-sdk/react";
import { ChatArea } from "@/components/chat-area";
import { BottomInput } from "@/components/bottom-input";
import { useMemo } from "react";

export default function Home() {
  const chatId = useMemo(() => {
    if (typeof window !== "undefined" && window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }
    return `chat-${Date.now()}`;
  }, []);
  const { messages, input, handleInputChange, handleSubmit, isLoading, stop, append } = useChat({
    id: chatId,
    body: { id: chatId },
    streamProtocol: "text"
  });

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
