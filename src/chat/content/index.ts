import type { Locale } from "@/utils/i18n/locale";
import type { ChatContent } from "./types";
import { en } from "./en";
import { es } from "./es";
import { pt } from "./pt";

export const chatContent: Record<Locale, ChatContent> = { en, es, pt };
