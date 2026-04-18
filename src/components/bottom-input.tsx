"use client";

import * as React from "react";
import { useState, useRef, useEffect } from "react";
import { Send, Mic, Square } from "lucide-react";

interface BottomInputProps {
    input: string;
    handleInputChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    isLoading: boolean;
    stop: () => void;
}

export function BottomInput({ input, handleInputChange, handleSubmit, isLoading, stop }: BottomInputProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Dynamically adjust textarea height based on content
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [input]);

    // Auto-resize textarea
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            // Only submit if form event exists and input is not empty
            if (input.trim() && !isLoading) {
                // Trigger the form submit programmatically
                e.currentTarget.form?.requestSubmit();
            }
        }
    };

    return (
        <div className="px-4 py-4 md:px-6 border-t border-border bg-background/80 backdrop-blur-md sticky bottom-[64px] md:bottom-0 z-10 w-full">
            <div className="max-w-[850px] mx-auto">
                <form
                    onSubmit={handleSubmit}
                    className="relative flex items-end gap-2 p-2 bg-card border border-border shadow-sm rounded-3xl overflow-hidden focus-within:ring-1 focus-within:ring-primary/50 transition-all duration-300"
                >
                    <button
                        type="button"
                        className="p-3 text-muted-foreground hover:text-foreground transition-colors rounded-full hover:bg-secondary flex-shrink-0 h-[48px] w-[48px] flex items-center justify-center"
                        title="Voice Input"
                    >
                        <Mic className="w-6 h-6" />
                    </button>

                    <textarea
                        ref={textareaRef}
                        tabIndex={0}
                        rows={1}
                        value={input}
                        onChange={handleInputChange}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask FIT4U for a workout..."
                        className="m-0 w-full resize-none border-0 bg-transparent py-[14px] px-2 text-foreground focus:ring-0 focus-visible:ring-0 max-h-[200px] outline-none placeholder:text-muted-foreground"
                        style={{ minHeight: "24px" }}
                    />

                    <div className="flex-shrink-0 pt-1 pb-1 pr-1 h-[48px] flex items-center">
                        {isLoading ? (
                            <button
                                type="button"
                                onClick={stop}
                                className="p-3 bg-destructive hover:bg-destructive/90 text-destructive-foreground rounded-full flex items-center justify-center transition-all duration-300 shadow-md transform hover:scale-105"
                                title="Stop generation"
                            >
                                <Square className="w-5 h-5 fill-current" />
                            </button>
                        ) : (
                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="p-3 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:hover:bg-primary text-primary-foreground rounded-full flex items-center justify-center transition-all duration-300 shadow-md transform active:scale-95 disabled:hover:scale-100 disabled:active:scale-100 disabled:cursor-not-allowed"
                                title="Send message"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </form>
                <div className="text-center mt-3 text-xs text-muted-foreground">
                    FIT4U AI can make mistakes. Consider verifying advanced medical advice with a professional trainer.
                </div>
            </div>
        </div>
    );
}
