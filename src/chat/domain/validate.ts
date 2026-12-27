import { MAX_QUESTION_LENGTH, TOPIC_IDS } from "../topics";
import type { Query } from "./answerSelector";

export function parseQuestion(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const question = value.trim();

  return question && question.length <= MAX_QUESTION_LENGTH ? question : null;
}

/** It only helps with follow-ups, so anything invalid is dropped. */
export function parsePrevious(
  question: unknown,
  topic: unknown,
): Query["previous"] {
  const previous = parseQuestion(question);
  if (!previous) return undefined;

  return { question: previous, topic: TOPIC_IDS.find((id) => id === topic) };
}
