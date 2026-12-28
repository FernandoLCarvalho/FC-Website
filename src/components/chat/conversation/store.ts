import {
  trackChatQuestionAsked,
  trackChatSuggestionClicked,
} from "@/analytics/events";
import { chatContent } from "@/chat/content";
import type { SuggestedTopicId } from "@/chat/topics";
import type { Locale } from "@/utils/i18n/locale";
import { requestReply, type Reply } from "./requestReply";

export type Exchange = {
  id: number;
  /** What the visitor typed. */
  question?: string;
  /** Set instead when the visitor tapped a suggestion. */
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
export function answerSuggestion(topic: SuggestedTopicId) {
  append({ suggestion: topic, reply: { topics: [topic] } });
  trackChatSuggestionClicked(topic);
}

/** The locale gives a tapped suggestion the text the visitor read. */
function previousExchange(locale: Locale) {
  const last = exchanges.at(-1);
  if (!last) return undefined;

  const question = last.suggestion
    ? chatContent[locale].suggestions[last.suggestion]
    : last.question!;
  const topic = last.reply?.topics[0];

  return {
    question,
    topic: topic === "unknown" || topic === "unavailable" ? undefined : topic,
  };
}

export async function askQuestion(question: string, locale: Locale) {
  const previous = previousExchange(locale);
  const id = append({ question, reply: null });
  const reply = await requestReply(question, previous);

  publish(
    exchanges.map((exchange) =>
      exchange.id === id ? { ...exchange, reply } : exchange,
    ),
  );
  trackChatQuestionAsked(reply.topics[0]);
}
