import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { activeThreads } from "./chat-order";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  activity_title: string | null;
  show_help: boolean;
  created_at: string;
}

/** How many recent messages the chat screen shows and the model sees. */
export const CHAT_SCREEN_LIMIT = 200;
export const CHAT_MODEL_HISTORY = 30;

export const CHAT_COLUMNS = "id, role, content, activity_title, show_help, created_at";

export function toChatMessage(row: {
  id: string;
  role: string;
  content: string;
  activity_title: string | null;
  show_help: boolean;
  created_at: string;
}): ChatMessage {
  return { ...row, role: row.role === "user" ? "user" : "assistant" };
}

export type ChatThread = Tables<"chat_threads">;

/** Draft chat id: nothing is stored until the first message is sent. */
export const NEW_THREAD = "new";

/** Threads that have at least one message, newest activity first. */
export const threadsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["threads", userId],
    queryFn: async (): Promise<ChatThread[]> => {
      const { data, error } = await supabase
        .from("chat_threads")
        .select("*, chat_messages(created_at)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return activeThreads(data ?? []);
    },
  });

/** Removes the parent's threads that never got a message (left over from older versions). */
export async function deleteEmptyThreads(userId: string) {
  // Never collect newly created threads while their first message is in flight.
  const cutoff = new Date(Date.now() - 5 * 60_000).toISOString();
  const { data, error } = await supabase.from("chat_threads").select("id, chat_messages(count)").eq("user_id", userId).lt("created_at", cutoff);
  if (error) return;
  const empty = data.filter((th) => !(th.chat_messages as unknown as { count: number }[])[0]?.count).map((th) => th.id);
  if (empty.length) {
    const { error: deleteError } = await supabase.from("chat_threads").delete().eq("user_id", userId).in("id", empty);
    if (deleteError) throw deleteError;
  }
}

export const threadQuery = (userId: string, threadId: string) =>
  queryOptions({
    queryKey: ["thread", userId, threadId],
    queryFn: async () => {
      if (threadId === NEW_THREAD) return null;
      const { data, error } = await supabase
        .from("chat_threads")
        .select("*")
        .eq("user_id", userId)
        .eq("id", threadId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export async function createChatThread(userId: string, title: string, activityKey: string | null = null) {
  const { data, error } = await supabase
    .from("chat_threads")
    .insert({ user_id: userId, title: title.slice(0, 160), activity_key: activityKey })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export type ChatStreamEvent =
  | { type: "user"; message: ChatMessage }
  | { type: "text"; text: string }
  | { type: "done"; message: ChatMessage }
  | { type: "error" };

export const chatQuery = (userId: string, threadId: string) =>
  queryOptions({
    queryKey: ["chat", userId, threadId],
    queryFn: async (): Promise<ChatMessage[]> => {
      if (threadId === NEW_THREAD) return [];
      const { data, error } = await supabase
        .from("chat_messages")
        .select(CHAT_COLUMNS)
        .eq("user_id", userId)
        .eq("thread_id", threadId)
        .order("created_at", { ascending: false })
        .limit(CHAT_SCREEN_LIMIT);
      if (error) throw error;
      return data.map(toChatMessage).reverse();
    },
  });
