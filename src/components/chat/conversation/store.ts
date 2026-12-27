import { chatContent } from "@/chat/content";
import type { SuggestedTopicId } from "@/chat/topics";
import type { Locale } from "@/utils/i18n/locale";
import { requestReply, type Reply } from "./requestReply";

export type Exchange = {
  id: number;
  question: string;
  /** The page language it was asked on. */
  locale: Locale;
  /** Set when the question was a tapped suggestion. */
  suggestion?: SuggestedTopicId;
  /** Null while waiting. */
  reply: Reply | null;
};

/*
 * Kept outside React: a language switch remounts the layout and the
 * conversation has to survive it. A reload clears it.
 */
const EMPTY: readonly Exchange[] = [];
let exchanges = EMPTY;
let lastId = 0;
const listeners = new Set<() => void>();

function publish(next: readonly Exchange[]) {
  exchanges = next;
  listeners.forEach((listener) => listener());
}

function append(exchange: Omit<Exchange, "id">) {
  const id = ++lastId;
  publish([...exchanges, { ...exchange, id }]);

  return id;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export const getExchanges = () => exchanges;
export const getServerExchanges = () => EMPTY;
export const resetConversation = () => publish(EMPTY);

/** Answered in the browser, with no request. */
export function answerSuggestion(topic: SuggestedTopicId, locale: Locale) {
  append({
    question: chatContent[locale].suggestions[topic],
    locale,
    suggestion: topic,
    reply: { topics: [topic], locale },
  });
}

export async function askQuestion(question: string, locale: Locale) {
  const id = append({ question, locale, reply: null });
  const reply = await requestReply(question, locale);

  publish(
    exchanges.map((exchange) =>
      exchange.id === id ? { ...exchange, reply } : exchange,
    ),
  );
}
