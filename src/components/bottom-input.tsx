"use client";

import * as React from "react";
import { useRef, useEffect } from "react";
import { ArrowUp, Square } from "lucide-react";

interface BottomInputProps {
  input: string;
  handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  stop: () => void;
}

export function BottomInput({
  input,
  handleInputChange,
  handleSubmit,
  isLoading,
  stop,
}: BottomInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const nextHeight = Math.min(textareaRef.current.scrollHeight, 180);
      textareaRef.current.style.height = `${nextHeight}px`;
      textareaRef.current.style.overflowY =
        textareaRef.current.scrollHeight > 180 ? "auto" : "hidden";
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isLoading) {
        e.currentTarget.form?.requestSubmit();
      }
    }
  };

  return (
    <div className="px-5 py-3.5 md:px-10 border-t border-border bg-background/95 backdrop-blur-sm sticky bottom-[64px] md:bottom-0 z-10 w-full">
      <div className="max-w-[1040px] mx-auto">
        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-2 p-2 pl-4 bg-card border border-border rounded-2xl focus-within:border-foreground/40 transition-colors"
        >
          <textarea
            id="chat-input"
            name="message"
            aria-label="Message FIT4U Coach"
            ref={textareaRef}
            tabIndex={0}
            rows={1}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask your coach for a workout, swap an exercise, or check form..."
            className="w-full resize-none overflow-hidden border-0 bg-transparent py-2.5 text-[15px] md:text-base text-foreground placeholder:text-muted-foreground focus:outline-none max-h-[180px]"
            style={{ minHeight: "44px" }}
          />

          <div className="flex-shrink-0 pb-0.5 pr-0.5">
            {isLoading ? (
              <button
                type="button"
                onClick={stop}
                className="h-9 w-9 bg-destructive text-destructive-foreground rounded-xl flex items-center justify-center hover:opacity-90 transition-opacity"
                title="Stop generation"
                aria-label="Stop generation"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="h-9 w-9 bg-primary text-primary-foreground rounded-xl flex items-center justify-center hover:brightness-95 transition-all disabled:opacity-35 disabled:cursor-not-allowed"
                title="Send message"
                aria-label="Send message"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}
          </div>
        </form>
        <p className="text-center mt-2 text-[11px] text-muted-foreground">
          AI coaching may make mistakes. Consult a qualified professional for injuries or medical advice.
        </p>
      </div>
    </div>
  );
}
