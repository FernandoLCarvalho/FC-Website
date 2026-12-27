import { chatContent } from "@/chat/content";
import type { AnswerId } from "@/chat/topics";
import { isSupportedLocale, type Locale } from "@/utils/i18n/locale";

const TIMEOUT_MS = 8_000;

export type Reply = { topics: readonly AnswerId[]; locale: Locale };

function isReply(value: unknown): value is Reply {
  const { topics, locale } = (value ?? {}) as Partial<Reply>;

  return (
    isSupportedLocale(locale) &&
    Array.isArray(topics) &&
    topics.length >= 1 &&
    topics.length <= 2 &&
    topics.every((id) => Object.hasOwn(chatContent[locale].answers, id))
  );
}

/** Any failure becomes the "unavailable" answer. */
export async function requestReply(
  question: string,
  pageLocale: Locale,
): Promise<Reply> {
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, locale: pageLocale }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body: unknown = response.ok ? await response.json() : null;
    if (isReply(body)) return body;
  } catch {
    // Network error, timeout or invalid JSON.
  }

  return { topics: ["unavailable"], locale: pageLocale };
}
