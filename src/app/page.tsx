"use client";

import { useChat } from "@ai-sdk/react";
import { Sidebar } from "@/components/sidebar";
import { ChatArea } from "@/components/chat-area";
import { BottomInput } from "@/components/bottom-input";

export default function Home() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, stop } = useChat();

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-background">
      {/* Desktop Sidebar Sidebar - Hidden on extreme mobile for now, can add hamburger later */}
      <div className="hidden md:flex h-full">
        <Sidebar />
      </div>

      {/* Main Chat Content Area */}
      <main className="flex flex-col flex-1 h-full w-full relative">
        <ChatArea messages={messages} isLoading={isLoading} />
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
