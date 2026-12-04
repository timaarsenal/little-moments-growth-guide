/** Sort nonempty threads by the latest message, not by thread creation. */
export function activeThreads<T extends { created_at: string; chat_messages: { created_at: string }[] }>(rows: T[]): Omit<T, "chat_messages">[] {
  return rows.filter((row) => row.chat_messages.length > 0)
    .sort((a, b) => latestMessage(b).localeCompare(latestMessage(a)))
    .map(({ chat_messages: _messages, ...thread }) => thread);
}

function latestMessage(row: { created_at: string; chat_messages: { created_at: string }[] }): string {
  return row.chat_messages.reduce((latest, message) => message.created_at > latest ? message.created_at : latest, row.created_at);
}

export function firstQuestionTitle(text: string): string {
  return text.trim().replace(/\s+/g, " ").slice(0, 160);
}