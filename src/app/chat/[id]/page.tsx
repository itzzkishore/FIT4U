"use client";

import { useEffect, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { Sidebar } from "@/components/sidebar";
import { ChatArea } from "@/components/chat-area";
import { BottomInput } from "@/components/bottom-input";
import { Loader2 } from "lucide-react";
import { getChatById } from "@/app/actions/chat";

export default function ChatPage({ params }: { params: { id: string } }) {
  const [isInitializing, setIsInitializing] = useState(true);
  const [initialMessages, setInitialMessages] = useState<any[]>([]);

  // We use useChat with an explicit id and initial messages
  const { messages, input, handleInputChange, handleSubmit, isLoading, stop, append, setMessages } = useChat({
    id: params.id,
    body: { id: params.id },
    streamProtocol: "text",
    initialMessages: initialMessages
  });

  useEffect(() => {
    async function fetchHistory() {
      try {
        const { chat, error } = await getChatById(params.id);
        
        if (chat && chat.messages) {
            // Parse JSONB array back to Message[] format if it's a string, otherwise it's already an array
            const parsedMsgs = typeof chat.messages === 'string' 
                ? JSON.parse(chat.messages) 
                : chat.messages;
            
            setInitialMessages(parsedMsgs);
            setMessages(parsedMsgs); // immediately hydrate the useChat state
        } else {
            console.error("Failed to load chat history:", error);
        }
      } catch (err) {
        console.error("Error loading chat:", err);
      } finally {
        setIsInitializing(false);
      }
    }

    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full">
        <Sidebar />
      </div>

      {/* Main Chat Content Area */}
      <main className="flex flex-col flex-1 h-full w-full relative">
        {isInitializing ? (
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
      </main>
    </div>
  );
}
