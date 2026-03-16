"use server";

import { auth } from "@/auth";
import { createClient } from "@supabase/supabase-js";
import { type Message } from "@ai-sdk/react";

// Initialize Supabase admin client (Server-Only)
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

/**
 * Saves or updates a chat session in the database.
 */
export async function saveChat(chatId: string, title: string, messages: Message[]) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { error: "Unauthorized" };
        }

        const { data, error } = await supabase
            .from("chats")
            .upsert({
                id: chatId,
                user_id: session.user.id,
                title: title,
                messages: JSON.stringify(messages),
                updated_at: new Date().toISOString()
            }, {
                onConflict: "id"
            })
            .select()
            .single();

        if (error) {
            console.error("Supabase upsert error:", error);
            return { error: error.message };
        }

        return { success: true, chat: data };
    } catch (e: any) {
        console.error("Save chat error:", e);
        return { error: e.message || "Unknown error" };
    }
}

/**
 * Fetches all chats for the currently logged in user
 */
export async function getUserChats() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { error: "Unauthorized", chats: [] };
        }

        const { data, error } = await supabase
            .from("chats")
            .select("id, title, updated_at")
            .eq("user_id", session.user.id)
            .order("updated_at", { ascending: false });

        if (error) {
            return { error: error.message, chats: [] };
        }

        return { chats: data || [] };
    } catch (e: any) {
        return { error: e.message, chats: [] };
    }
}

/**
 * Fetches a specific chat by ID
 */
export async function getChatById(chatId: string) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return { error: "Unauthorized", chat: null };
        }

        const { data, error } = await supabase
            .from("chats")
            .select("*")
            .eq("id", chatId)
            .eq("user_id", session.user.id)
            .single();

        if (error) {
            return { error: error.message, chat: null };
        }

        // Supabase returns the JSONB as an object/array, we just need to ensure it matches Message[] structure
        return { chat: data };
    } catch (e: any) {
        return { error: e.message, chat: null };
    }
}
