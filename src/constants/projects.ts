import type { Locale } from "@/utils/i18n/locale";
import type messages from "../../messages/en.json";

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
  tools: ["React", "TypeScript", "MUI", "IndexedDB", "Playwright"],
} as const;

/** Projects with private code: described, never linked. */
export const prototypes = [
  {
    id: "lexdesk",
    name: "LexDesk",
    descriptionKey: "PROJECT_LEXDESK_DESCRIPTION",
    statusKey: "PROJECT_LEXDESK_STATUS",
    tools: ["C#", ".NET", "Avalonia", "SQLite", "OpenAI API", "Anthropic API"],
  },
  {
    id: "perceptual-eq",
    name: "Perceptual EQ",
    descriptionKey: "PROJECT_PERCEPTUAL_EQ_DESCRIPTION",
    statusKey: "PROJECT_PERCEPTUAL_EQ_STATUS",
    tools: ["C++", "JUCE", "MCP", "Python", "CMake"],
  },
] as const satisfies readonly {
  id: string;
  name: string;
  descriptionKey: keyof typeof messages;
  statusKey: keyof typeof messages;
  tools: readonly string[];
}[];

export const WEBSITE = {
  repositoryUrl: "https://github.com/FernandoLCarvalho/FC-Website",
  tools: [
    "Next.js",
    "TypeScript",
    "React Three Fiber",
    "Playwright",
    "Storybook",
  ],
} as const;
