import { chatContent } from "@/chat/content";
import type { AnswerId, TopicId } from "@/chat/topics";

const TIMEOUT_MS = 8_000;

export type Reply = { topics: readonly AnswerId[] };

function isReply(value: unknown): value is Reply {
  const { topics } = (value ?? {}) as Partial<Reply>;

  return (
    Array.isArray(topics) &&
    topics.length >= 1 &&
    topics.length <= 2 &&
    topics.every((id) => Object.hasOwn(chatContent.en.answers, id))
  );
}

/** Any failure becomes the "unavailable" answer. */
export async function requestReply(
  question: string,
  previous?: { question: string; topic?: TopicId },
): Promise<Reply> {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        question,
        previousQuestion: previous?.question,
        previousTopic: previous?.topic,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body: unknown = response.ok ? await response.json() : null;
    if (isReply(body)) return body;
  } catch {
    // Network error, timeout or invalid JSON.
  }

  return { topics: ["unavailable"] };
}
