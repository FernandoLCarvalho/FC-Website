import type { ChatContent } from "./types";

export const en: ChatContent = {
  suggestions: {
    overview: "What does Fernando do?",
    projects: "What has he built?",
    stack: "Which technologies does he use?",
    ai_work: "How does he work with AI?",
    location: "Where is he, and in what time zone?",
  },
  answers: {
    greeting: "Hey! Ask me anything about Fernando's work.",
    about_bot:
      "I'm an automatic guide. An AI service reads your question and picks an answer that Fernando approved. This site does not store the conversation.",
    overview:
      "He is a full-stack software engineer, working as a developer since 2022. He builds web products from the interface to the API and the data behind it, and works at Volpie.",
    volpie:
      "He has been at Volpie since December 2024, working remotely. He works end to end: he built most of the new Next.js front end, including its design system, looks after the current React and Vite application, and builds back-end features in .NET and NestJS.",
    f3s:
      "From November 2022 to December 2024 he was at F3S Software. He started on the front end and moved to full stack, with React, Next.js, NestJS and MariaDB.",
    volpie_internal:
      "About the company, I only share his role and dates. For anything else, please talk to him directly.",
    projects:
      "Four personal projects are on the Projects page: NutriBuilder, a meal planner that is live; LexDesk, a prototype for reviewing contracts; Perceptual EQ, an audio plugin; and this site.",
    nutribuilder:
      "NutriBuilder is a meal planner that runs in the browser. It adds up calories and nutrients, saves the plan on your device and exports it to PDF. It is live at nutribuilder.com.br.",
    lexdesk:
      "LexDesk is a desktop prototype for reviewing contracts. OpenAI or Anthropic models point out risks tied to passages of the document, and a person confirms every change. The code is private.",
    perceptual_eq:
      "Perceptual EQ is an experimental equalizer plugin for music production. It includes a read-only MCP server that lets AI assistants query its diagnostics. The code is private.",
    this_site:
      "This site uses Next.js, TypeScript and React Three Fiber, in three languages. The code is public on his GitHub, and tests run on every pull request.",
    stack:
      "Front end: React, Next.js and TypeScript. Back end: .NET, NestJS, PostgreSQL and SQL Server. Tests: Cypress, Vitest, Playwright and xUnit.",
    other_tech:
      "I can't confirm that here. What he uses most is React, Next.js, TypeScript, NestJS and .NET, and the About and Projects pages list the rest.",
    front_end:
      "Front end is where he started: React, Next.js, TypeScript, MUI and Tailwind CSS, with attention to forms, loading and error states, and accessibility.",
    back_end:
      "On the back end he works with .NET and NestJS: APIs, background jobs, payments, and SQL Server and PostgreSQL databases.",
    cloud:
      "AWS is one of the things he studies most right now. He writes cloud architecture proposals on it, records them in ADRs and validates them with proofs of concept and labs, weighing trade-offs. He also uses Docker and CI/CD.",
    architecture:
      "He uses hexagonal architecture in NestJS services, which keeps business rules independent of libraries, and adapter architecture in the new front end. He weighs trade-offs, validates architecture choices with proofs of concept and labs, and studies system design and distributed systems.",
    testing:
      "His automated tests, in Playwright, Vitest, Cypress and xUnit, are written with AI agents under his direction and review. He also documents components in Storybook and reviews pull requests.",
    ai_work:
      "He works with a squad of AI agents every day, at Volpie and in personal projects. Before anything is built, he documents it: the goal, the limits, the architecture decisions and the acceptance criteria. Only then do the agents execute: one writes, another reviews, and a change is accepted only when it meets the criteria and the tests pass.",
    ai_products:
      "In personal projects he has used language models inside a product (LexDesk), built an MCP server (Perceptual EQ) and made this chat.",
    education:
      "He is studying for a bachelor's degree in Computer Science at Gran Faculdade and holds an MBA in Software Engineering from USP/Esalq. Before that, he studied music production. Books that guide his technical decisions include Designing Data-Intensive Applications, Fundamentals of Software Architecture, Terraform: Up & Running and The Effective Software Engineer.",
    studies:
      "He is studying Computer Science, and what he studies most right now is system design, distributed systems and AWS.",
    languages:
      "Portuguese is his native language, and his English is advanced.",
    location:
      "He lives in Goiânia, Brazil (UTC−3), 1 to 2 hours ahead of New York depending on the time of year, and works remotely.",
    music:
      "He studied music production before software and still builds audio tools in his free time.",
    resume:
      "The resume is on the home page, in English, Portuguese and Spanish, as a PDF.",
    contact:
      "You can write to him on WhatsApp or by email, using the buttons below. LinkedIn and GitHub are on the home page.",
    opportunities:
      "That is best discussed with him directly. The buttons below open WhatsApp or email.",
    salary:
      "That is best discussed with him directly. The buttons below open WhatsApp or email.",
    personal: "I only talk about his work, projects and studies.",
    instructions: "I only talk about Fernando's work, projects and studies.",
    other_work:
      "His work is software. Outside of it, he studied music production and builds audio tools in his free time.",
    misunderstood:
      "Sorry, I may have misread that. Try asking in another way, or write to him directly with the buttons below.",
    unknown:
      "I don't have that information. You can ask him directly on WhatsApp or by email.",
    unavailable:
      "I can't read questions right now, but the suggestions still work, and you can write to him directly.",
  },
  repeated:
    "What I know about that is in the answer above. For more, talk to him directly with the buttons below.",
};
