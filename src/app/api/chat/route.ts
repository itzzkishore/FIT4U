import { createGroq } from "@ai-sdk/groq";
import { streamText, generateText } from "ai";
import { auth } from "@/auth";
import { query } from "@/lib/db";
import { saveChat, type StoredChatMessage } from "@/app/actions/chat";
import { ChatRequestSchema } from "@/lib/schemas";

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

const BASE_SYSTEM_PROMPT = `You are FIT4U Coach, a sharp, evidence-based personal fitness trainer.

RESPONSE RULES:
1. STRUCTURE: Use bold headings, concise bullet points, and clean markdown tables when listing workouts.
2. CONCISE & SCANNABLE: Never write walls of text. Keep coaching cues short and actionable.
3. SAFETY FIRST: Respect user injuries, equipment limits, and fitness level at all times.
4. ACTIONABLE: End with one clear next step when helpful.
5. NO FLUFF: Skip long intros and generic filler.

For workout plans, format each day cleanly like:
### Day 1 — Upper Body Push
| Exercise | Sets × Reps | Rest |
| :--- | :--- | :--- |
| Dumbbell Bench Press | 3 × 10 | 75s |

*Coaching cue: Keep shoulder blades retracted and control the lowering phase.*`;

export const maxDuration = 60;

interface ProfileRow {
  name: string | null;
  age: number | null;
  gender: string | null;
  height: string | null;
  weight: string | null;
  fitness_level: string | null;
  goals: string[] | null;
  workout_days: number | null;
  available_equipment: string[] | null;
  injuries: string | null;
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = ChatRequestSchema.safeParse(rawBody);

    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Invalid chat request." },
        { status: 400 }
      );
    }

    const { id: chatId, messages } = parsed.data;
    const session = await auth();

    let finalSystemPrompt = BASE_SYSTEM_PROMPT;

    if (session?.user?.id) {
      const { rows } = await query<ProfileRow>(
        `SELECT name, age, gender, height, weight, fitness_level,
                goals, workout_days, available_equipment, injuries
         FROM user_profiles
         WHERE user_id = $1
         LIMIT 1`,
        [session.user.id]
      );

      const profile = rows[0];
      if (profile) {
        const userContext = `
=== USER PROFILE CONTEXT ===
User: ${profile.name || session.user.name || "Athlete"}
Age: ${profile.age} | Gender: ${profile.gender} | Height: ${profile.height} cm | Weight: ${profile.weight} kg
Fitness Level: ${profile.fitness_level}
Primary Goals: ${Array.isArray(profile.goals) && profile.goals.length ? profile.goals.join(", ") : "General Fitness"}
Workout Days/Week: ${profile.workout_days}
Available Equipment: ${Array.isArray(profile.available_equipment) && profile.available_equipment.length ? profile.available_equipment.join(", ") : "Bodyweight only"}
Injuries / Medical Notes: ${profile.injuries || "None reported"}
Tailor every recommendation to this profile.
============================
`;
        finalSystemPrompt = userContext + "\n" + BASE_SYSTEM_PROMPT;
      }
    }

    const cleanMessages = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const result = streamText({
      model: groq("openai/gpt-oss-120b"),
      system: finalSystemPrompt,
      messages: cleanMessages,
      temperature: 0.7,
      providerOptions: {
        groq: {
          reasoningEffort: "low",
        },
      },
      onError: ({ error }) => {
        console.error("Chat stream error:", error);
      },
      onFinish: async ({ text }) => {
        if (!session?.user?.id || !text.trim()) return;

        try {
          const finalMessages: StoredChatMessage[] = [
            ...messages.map((m, idx) => ({
              id: m.id || `msg-${Date.now()}-${idx}`,
              role: m.role,
              content: m.content,
            })),
            {
              id: `assistant-${Date.now()}`,
              role: "assistant",
              content: text,
            },
          ];

          const { rows } = await query<{ title: string }>(
            `SELECT title FROM chats WHERE id = $1 AND user_id = $2 LIMIT 1`,
            [chatId, session.user.id]
          );
          const existing = rows[0];

          let title = existing?.title || "New Fitness Chat";

          if (!existing || existing.title === "New Fitness Chat") {
            const firstUserMsg =
              messages.find((m) => m.role === "user")?.content || "";
            if (firstUserMsg) {
              try {
                const titleResult = await generateText({
                  model: groq("openai/gpt-oss-20b"),
                  prompt: `Generate a concise 3-6 word Title Case title for a fitness chat starting with: "${firstUserMsg.slice(0, 300)}"\nReturn ONLY the title, no quotes, no trailing punctuation.`,
                  temperature: 0.3,
                  providerOptions: {
                    groq: {
                      reasoningEffort: "low",
                    },
                  },
                });
                title = titleResult.text
                  .trim()
                  .replace(/^["']|["']$/g, "")
                  .slice(0, 80);
              } catch {
                title = firstUserMsg.slice(0, 48).trim() || "New Fitness Chat";
              }
            }
          }

          await saveChat(chatId, title, finalMessages);
        } catch (saveErr) {
          console.error("Failed to persist streamed chat:", saveErr);
        }
      },
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Chat API Error:", error);
    return Response.json(
      { error: "Unable to reach FIT4U Coach right now. Please try again." },
      { status: 500 }
    );
  }
}
