"use client";

import { useChat } from "@ai-sdk/react";
import { Sidebar } from "@/components/sidebar";
import { ChatArea } from "@/components/chat-area";
import { BottomInput } from "@/components/bottom-input";
import { useMemo } from "react";

export default function Home() {
  const chatId = useMemo(() => `chat-${Date.now()}`, []);
  const { messages, input, handleInputChange, handleSubmit, isLoading, stop, append } = useChat({
    id: chatId,
    body: { id: chatId },
    streamProtocol: "text"
  });

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full">
        <Sidebar />
      </div>

      {/* Main Chat Content Area */}
      <main className="flex flex-col flex-1 h-full w-full relative">
        <ChatArea messages={messages} isLoading={isLoading} append={append} />
        <BottomInput
          input={input}
          handleInputChange={handleInputChange}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
          stop={stop}
        />
      </main>
    </div>
  );
}
