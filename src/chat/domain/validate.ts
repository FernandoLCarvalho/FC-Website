import { MAX_QUESTION_LENGTH } from "../topics";

export function parseQuestion(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const question = value.trim();

  return question && question.length <= MAX_QUESTION_LENGTH ? question : null;
}
