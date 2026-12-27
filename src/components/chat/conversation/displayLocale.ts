import type { Locale } from "@/chat/domain/locale";

/** An answer keeps the question's language until the page language changes. */
export function displayLocale(
  askedOn: Locale,
  answeredIn: Locale,
  pageLocale: Locale,
): Locale {
  return pageLocale === askedOn ? answeredIn : pageLocale;
}
