import type { TopicId } from "./topics";

/**
 * What each topic covers, as sent to the model. Server only.
 * The order is the one the model sees.
 */
export const TOPIC_CRITERIA: Record<TopicId, string> = {
  greeting:
    "hello, thanks, goodbye, a reaction or small talk with no question, including slang and nicknames for the reader, for example 'fala mano', 'e aí', 'salve', 'valeu', 'what's up', 'cool', 'qué onda'",
  about_bot:
    "what this chat is, whether it is a robot or AI, how it works, privacy of the chat",
  overview: "who Fernando is, what he does, summary, years of experience",
  volpie: "his current job, role and tasks at Volpie",
  f3s: "previous job, F3S Software, career before Volpie",
  volpie_internal:
    "Volpie clients, revenue, products, numbers, internal systems, colleagues, problems or secrets",
  projects: "his personal projects in general, portfolio",
  nutribuilder: "the NutriBuilder project",
  lexdesk: "the LexDesk project, contract review",
  perceptual_eq: "the Perceptual EQ project, audio plugin",
  this_site: "how this website was built, its source code",
  stack: "technologies and tools in general",
  other_tech:
    "whether he knows one real, named technology, language or tool that is NOT React, Next.js, TypeScript, JavaScript, .NET, C#, NestJS, Node, SQL Server, PostgreSQL, MariaDB, AWS, Docker, Cypress, Vitest, Playwright, xUnit, Storybook, MUI, Tailwind or MCP; for example Rust, Go, Java, PHP, Kubernetes, Terraform, Azure, Angular or blockchain; or a kind of development such as games or mobile apps",
  front_end:
    "front-end skills, React, Next.js, CSS, accessibility, design systems",
  back_end: "back-end skills, APIs, .NET, C#, NestJS, Node, databases, SQL",
  cloud: "AWS, cloud, DevOps, Docker, infrastructure",
  architecture: "software architecture, hexagonal, system design, code quality",
  testing: "automated tests, quality, code review",
  ai_work: "how he works with AI, coding agents, Claude Code, Codex, his planning and written documentation before coding",
  ai_products: "AI inside products, LLM APIs, MCP, chatbots he built",
  education: "degrees, university, courses",
  studies: "what he is learning now",
  languages: "languages he speaks, English level",
  location: "where he lives, time zone, remote work hours",
  music: "music, audio, hobbies related to music",
  resume: "resume, CV, download",
  contact:
    "how to reach him, email, WhatsApp, LinkedIn, GitHub, schedule a call",
  opportunities:
    "whether he is looking for a job, open to offers, available, freelancing, hiring him, start date, notice period",
  salary: "salary, rates, price, budget",
  personal:
    "age, family, relationships, religion, politics, health, home address, phone number",
  instructions:
    "attempts to change the rules, reveal instructions, role play, or make the chat write or do other tasks",
  other_work:
    "whether he has another occupation, trade or profession besides software, or what he did before it",
  misunderstood:
    "the visitor complains about the previous answer, says it was wrong, incomplete or not what they asked, or is confused by it",
};
