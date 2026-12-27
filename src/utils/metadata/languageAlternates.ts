import { routing } from "@/i18n/routing";

export function languageAlternates(path: string, baseUrl = "") {
  const entries = [
    ...routing.locales.map((locale) => [locale, locale]),
    ["x-default", routing.defaultLocale],
  ];

  return Object.fromEntries(
    entries.map(([language, locale]) => [
      language,
      `${baseUrl}/${locale}${path}`,
    ]),
  );
}
