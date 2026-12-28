import type messages from "../../messages/en.json";

export interface StackCategory {
  id: string;
  titleKey: keyof typeof messages;
  descriptionKey: keyof typeof messages;
  tools: readonly string[];
}

export const stackCategories = [
  {
    id: "front-end",
    titleKey: "STACK_FRONT_END_TITLE",
    descriptionKey: "STACK_FRONT_END_DESCRIPTION",
    tools: [
      "React",
      "Next.js",
      "TypeScript",
      "MUI",
      "Tailwind CSS",
      "TanStack Query",
      "Zustand",
    ],
  },
  {
    id: "back-end",
    titleKey: "STACK_BACK_END_TITLE",
    descriptionKey: "STACK_BACK_END_DESCRIPTION",
    tools: [
      ".NET",
      "NestJS",
      "REST APIs",
      "PostgreSQL",
      "SQL Server",
      "MariaDB",
    ],
  },
  {
    id: "quality",
    titleKey: "STACK_QUALITY_TITLE",
    descriptionKey: "STACK_QUALITY_DESCRIPTION",
    tools: ["Cypress", "Vitest", "Playwright", "xUnit", "Storybook", "Docker", "CI/CD"],
  },
  {
    id: "ai",
    titleKey: "STACK_AI_TITLE",
    descriptionKey: "STACK_AI_DESCRIPTION",
    tools: ["Claude Code", "Codex", "MCP", "OpenAI API", "Anthropic API"],
  },
] as const satisfies readonly StackCategory[];
