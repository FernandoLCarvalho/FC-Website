import { useLocale } from "next-intl";
import { useSyncExternalStore } from "react";
import type { SuggestedTopicId } from "@/chat/topics";
import {
  answerSuggestion,
  askQuestion,
  getExchanges,
  getServerExchanges,
  subscribe,
} from "../conversation/store";

export function useConversation() {
  const locale = useLocale();
  const exchanges = useSyncExternalStore(
    subscribe,
    getExchanges,
    getServerExchanges,
  );

  return {
    exchanges,
    isPending: exchanges.some((exchange) => !exchange.reply),
    usedSuggestions: new Set(
      exchanges.map((exchange) => exchange.suggestion?.id),
    ),
    ask: (question: string) => void askQuestion(question, locale),
    suggest: (topic: SuggestedTopicId) => answerSuggestion(topic, locale),
  };
}
