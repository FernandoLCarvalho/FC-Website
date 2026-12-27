import { readFileSync } from "node:fs";

export const LOCALES = ["en", "pt", "es"] as const;

export const COPY = Object.fromEntries(
  LOCALES.map((locale) => [
    locale,
    JSON.parse(
      readFileSync(
        new URL(`../messages/${locale}.json`, import.meta.url),
        "utf8",
      ),
    ) as Record<string, string>,
  ]),
) as Record<(typeof LOCALES)[number], Record<string, string>>;
