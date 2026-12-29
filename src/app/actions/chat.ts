"use server";

import { auth } from "@/auth";
import { query } from "@/lib/db";
import { RenameChatSchema, UuidSchema } from "@/lib/schemas";

export interface StoredChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatSummary {
  id: string;
  title: string;
  updated_at: string;
}

/**
 * Saves or updates a chat session in PostgreSQL.
 * Verifies ownership globally before upserting to prevent cross-user ID overwrites.
 */
export async function saveChat(
  chatId: string,
  title: string,
  messages: StoredChatMessage[]
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "Unauthorized" };
    }

    const parsedId = UuidSchema.safeParse(chatId);
    if (!parsedId.success) {
      return { error: "Invalid chat ID." };
    }

    const existingRes = await query<{ user_id: string; title: string }>(
      `SELECT user_id, title FROM chats WHERE id = $1 LIMIT 1`,
      [parsedId.data]
    );
    const existing = existingRes.rows[0];

    if (existing && existing.user_id !== session.user.id) {
      return { error: "Forbidden" };
    }

    const finalTitle =
      existing?.title && existing.title !== "New Fitness Chat"
        ? existing.title
        : title.trim().slice(0, 80) || "New Fitness Chat";

    const { rows } = await query<ChatSummary>(
      `INSERT INTO chats (id, user_id, title, messages, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, now())
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         messages = EXCLUDED.messages,
         updated_at = now()
       WHERE chats.user_id = EXCLUDED.user_id
       RETURNING id, title, updated_at`,
      [parsedId.data, session.user.id, finalTitle, JSON.stringify(messages)]
    );

    return { success: true, chat: rows[0] };
  } catch (err) {
    console.error("saveChat error:", err);
    return { error: "Failed to save chat." };
  }
}

/**
 * Fetches all chats for the currently logged in user.
 */
export async function getUserChats(): Promise<{
  chats: ChatSummary[];
  error?: string;
}> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "Unauthorized", chats: [] };
    }

    const { rows } = await query<{
      id: string;
      title: string;
      updated_at: Date | string;
    }>(
      `SELECT id, title, updated_at
       FROM chats
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [session.user.id]
    );

    const chats: ChatSummary[] = rows.map((r) => ({
      id: r.id,
      title: r.title,
      updated_at:
        r.updated_at instanceof Date ? r.updated_at.toISOString() : r.updated_at,
    }));

    return { chats };
  } catch (err) {
    console.error("getUserChats error:", err);
    return { error: "Failed to load chats.", chats: [] };
  }
}

/**
 * Fetches a specific chat by ID (owner-only).
 */
export async function getChatById(chatId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { error: "Unauthorized", chat: null };
    }

    const parsedId = UuidSchema.safeParse(chatId);
    if (!parsedId.success) {
      return { error: "Invalid chat ID.", chat: null };
    }

    const { rows } = await query<{
      id: string;
      title: string;
      messages: StoredChatMessage[];
      updated_at: Date | string;
    }>(
      `SELECT id, title, messages, updated_at
       FROM chats
       WHERE id = $1 AND user_id = $2
       LIMIT 1`,
      [parsedId.data, session.user.id]
    );

    const row = rows[0];
    if (!row) {
      return { error: "Chat not found.", chat: null };
    }

    return {
      chat: {
        ...row,
        updated_at:
          row.updated_at instanceof Date
            ? row.updated_at.toISOString()
            : row.updated_at,
      },
    };
  } catch (err) {
    console.error("getChatById error:", err);
    return { error: "Failed to load chat.", chat: null };
  }
}

/**
 * Deletes a chat session by ID (owner-only).
 */
export async function deleteChat(chatId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized" };

    const parsedId = UuidSchema.safeParse(chatId);
    if (!parsedId.success) return { error: "Invalid chat ID." };

    await query(`DELETE FROM chats WHERE id = $1 AND user_id = $2`, [
      parsedId.data,
      session.user.id,
    ]);

    return { success: true };
  } catch (err) {
    console.error("deleteChat error:", err);
    return { error: "Failed to delete chat." };
  }
}

/**
 * Renames a chat session (owner-only).
 */
export async function renameChat(chatId: string, newTitle: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) return { error: "Unauthorized" };

    const parsed = RenameChatSchema.safeParse({ chatId, newTitle });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message || "Invalid title." };
    }

    await query(
      `UPDATE chats SET title = $1, updated_at = now() WHERE id = $2 AND user_id = $3`,
      [parsed.data.newTitle, parsed.data.chatId, session.user.id]
    );

    return { success: true };
  } catch (err) {
    console.error("renameChat error:", err);
    return { error: "Failed to rename chat." };
  }
}
