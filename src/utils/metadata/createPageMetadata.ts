import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { PAGE_PATHS, SITE_NAME, SOCIAL_PREVIEW } from "@/constants/site";
import { routing } from "@/i18n/routing";
import { isSupportedLocale, type Locale } from "@/utils/i18n/locale";
import { languageAlternates } from "./languageAlternates";

const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: "en_US",
  es: "es_ES",
  pt: "pt_BR",
};

export function createPageMetadata(page: keyof typeof PAGE_PATHS) {
  return async function generateMetadata({
    params,
  }: {
    params: Promise<{ locale: string }>;
  }): Promise<Metadata> {
    const { locale } = await params;
    if (!isSupportedLocale(locale)) notFound();

    const t = await getTranslations({ locale });
    const title = t(`META_${page}_TITLE`);
    const description = t(`META_${page}_DESCRIPTION`);
    const url = `/${locale}${PAGE_PATHS[page]}`;

    return {
      title,
      description,
      alternates: {
        canonical: url,
        languages: languageAlternates(PAGE_PATHS[page]),
      },
      openGraph: {
        title,
        description,
        url,
        locale: OPEN_GRAPH_LOCALES[locale],
        alternateLocale: routing.locales
          .filter((other) => other !== locale)
          .map((other) => OPEN_GRAPH_LOCALES[other]),
        siteName: SITE_NAME,
        type: "website",
        images: [SOCIAL_PREVIEW],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [SOCIAL_PREVIEW],
      },
    };
  };
}
