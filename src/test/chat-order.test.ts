import { describe, expect, it } from "vitest";
import { activeThreads, firstQuestionTitle } from "@/lib/chat-order";

describe("chat history rules", () => {
  it("opens the last active conversation even if it was created earlier", () => {
    const rows = [
      { id: "old", created_at: "2026-12-01", chat_messages: [{ created_at: "2026-12-04" }] },
      { id: "newer", created_at: "2026-12-03", chat_messages: [{ created_at: "2026-12-03" }] },
    ];
    expect(activeThreads(rows).map((row) => row.id)).toEqual(["old", "newer"]);
  });
  it("excludes conversations without a first message", () => {
    expect(activeThreads([{ id: "empty", created_at: "2026-12-04", chat_messages: [] }])).toEqual([]);
  });
  it("uses the parent's first question as the title", () => {
    expect(firstQuestionTitle("  Чем занять Эли?  ")).toBe("Чем занять Эли?");
  });
});