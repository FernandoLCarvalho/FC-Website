import type { AnswerId, SuggestedTopicId } from "../topics";

export type ChatContent = {
  suggestions: Record<SuggestedTopicId, string>;
  answers: Record<AnswerId, string>;
};
