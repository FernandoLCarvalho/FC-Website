import type { MetadataRoute } from "next";
import { PAGE_PATHS, SITE_URL } from "@/constants/site";
import { routing } from "@/i18n/routing";
import { languageAlternates } from "@/utils/metadata/languageAlternates";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(PAGE_PATHS).flatMap((path) =>
    routing.locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      alternates: { languages: languageAlternates(path, SITE_URL) },
    })),
  );
}
