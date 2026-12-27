import { MAX_QUESTION_LENGTH } from "../topics";
import { LOCALES, type Locale } from "./locale";

const FALLBACK_LOCALE: Locale = "en";

export function parseQuestion(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const question = value.trim();

  return question && question.length <= MAX_QUESTION_LENGTH ? question : null;
}

export function parseLocale(value: unknown): Locale {
  return LOCALES.find((locale) => locale === value) ?? FALLBACK_LOCALE;
}
