import type { Locale } from "@/utils/i18n/locale";

const LOCALIZED_NUTRIBUILDER: Record<Locale, { url: string; image: string }> = {
  en: {
    url: "https://nutribuilder.com.br/en",
    image: "/projects/nutribuilder-en.webp",
  },
  es: {
    url: "https://nutribuilder.com.br/es",
    image: "/projects/nutribuilder-es.webp",
  },
  pt: {
    url: "https://nutribuilder.com.br/",
    image: "/projects/nutribuilder-pt.webp",
  },
};

export const NUTRIBUILDER = {
  name: "NutriBuilder",
  localized: LOCALIZED_NUTRIBUILDER,
  icon: "/projects/nutribuilder-icon.png",
  launchDate: "2026-10-07",
} as const;
