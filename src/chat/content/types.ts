import type { AnswerId, SuggestedTopicId } from "../topics";

export type ChatContent = {
  suggestions: Record<SuggestedTopicId, string>;
  answers: Record<AnswerId, string>;
  /** Shown in place of an answer that is already right above. */
  repeated: string;
};
