# Fernando Carvalho's website

[![CI](https://github.com/FernandoLCarvalho/FC-Website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/FernandoLCarvalho/FC-Website/actions/workflows/ci.yml)

My portfolio, with a home page, an about page and a projects page in English, Portuguese and Spanish, and a small chat that answers questions about my work.

Live at <https://fernandolcarvalho.com>.

## Stack

Next.js 16 (App Router), React 19, TypeScript, CSS Modules, next-intl, Three.js with React Three Fiber and drei, Storybook and Playwright.

## Layout

```text
src/
  app/[locale]/   pages and root layout
  app/api/chat/   the chat endpoint
  chat/           chat topics, answers, rules and provider adapters
  components/     about, chat, home, projects, shell, three (3D scene), ui
  constants/      career, contact, navigation, projects, site and technologies data
  i18n/           locale routing and message loading
  proxy.ts        locale middleware
messages/         translations: en, es, pt
public/           images, the 3D model and the resume PDFs
resume/           HTML and CSS sources of the resumes
e2e/              Playwright tests and visual baselines
tests/unit/       chat rule and adapter tests, without a browser
.storybook/       Storybook configuration and design token docs
```

## Running locally

You need Node 24.21.0 or a later 24.x (`nvm use` reads `.nvmrc`).

```bash
npm ci
npm run dev        # http://localhost:3001
```

Or with Docker:

```bash
docker compose up --build
```

## Environment variables

All are optional. Put them in `.env.local`. The `NEXT_PUBLIC_` prefix means **their values are visible to anyone in the browser**, so never put a secret there.

| Name | Purpose | When missing |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Base URL for page metadata, `sitemap.xml` and `robots.txt` | The live URL is used |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Email link | A default in `src/constants/contact.ts` |
| `NEXT_PUBLIC_GITHUB_URL` | GitHub link | A default in the same file |
| `NEXT_PUBLIC_LINKEDIN_URL` | LinkedIn link | A default in the same file |
| `NEXT_PUBLIC_PHONE_NUMBER` | Number for the WhatsApp button | The button is hidden |
| `NEXT_PUBLIC_API_KEY` | Google Maps Embed API key (restrict it by referrer) | The about page shows the location as text, without the map |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | PostHog project token (public by design) | Nothing is measured |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog ingestion host, such as `https://us.i.posthog.com` | Nothing is measured |

## Analytics

PostHog counts page views, page leaves, clicks on the contacts and the resume, and chat use (opened, suggestion tapped, subject of a question). Its library is downloaded only after the page is ready, and events wait for it and for the visitor's country (up to 1.5 s); a visit that leaves before both arrive is not counted. Addresses are sent without any parameter but `utm_*`, and referrers as their origin only. It runs cookieless and anonymous, so **Cookieless tracking** must be enabled in the PostHog project settings, or the events are discarded. Autocapture, session replay, heatmaps and error capture are off, and what a visitor types in the chat is never sent. The events are listed in `src/analytics/events.ts`.

The visitor's country comes from `GET /api/country`, which returns only the two-letter code Vercel derives from the address (none on localhost) and is called only when PostHog is configured.

## Chat

Visitors type a question or tap a suggestion. A model reads the question and picks among answers written in `src/chat/content/`; it never writes text that visitors see. `POST /api/chat` returns only topic ids: the browser already has the texts and shows them in the language selected on the site. Suggestions are answered in the browser, with no request. The previous question and its topic are sent along with each new question, so follow-ups are understood; nothing is stored.

These are **server** variables. Do not give them the `NEXT_PUBLIC_` prefix.

| Name | Purpose | When missing |
| --- | --- | --- |
| `CHAT_PROVIDER` | `jev` or `offline` (keyword matching) | `jev` |
| `TYPESAFE_API_KEY` | TypeSafe key for the Jev model | Free questions are off, unless `CHAT_PROVIDER` is `offline` |

`jev` without a key, or any other `CHAT_PROVIDER` value, makes the endpoint answer 503 and turns free questions off: the chat says so, and suggestions and contacts keep working. `offline` never starts by itself, because the chat tells visitors that an AI service reads their question. The endpoint accepts same-origin JSON only, with a limit of 10 questions per visitor every 10 minutes, kept in memory per server instance.

To add a provider, write an adapter that implements `AnswerSelector` in `src/chat/adapters/` and register it in `src/chat/createAnswerSelector.ts`. The topic descriptions sent to the model are in `src/chat/topicCriteria.ts`.

## Quality

```bash
npm run lint
npm run typecheck
npm run test:unit                   # chat rules and adapters
npm run storybook                   # http://127.0.0.1:6006, with the accessibility addon
npx playwright install chromium     # once
npm run test:e2e                    # functional tests, then visual comparisons
```

The browser tests build the site and serve it on port 3100 (`E2E_PORT` changes it). They cover navigation, languages, the home, about and projects pages, the 3D scene, console errors, and accessibility behavior such as control names, keyboard focus and zoom.

CI runs lint, types, the unit tests, a dependency audit, the Storybook build and the functional tests in desktop, mobile and mobile landscape viewports. The visual baselines were captured on macOS, so those comparisons run locally. `npm run test:e2e:update` refreshes them.

## Resumes

`npm run resume:build` renders the HTML in `resume/` to the PDFs in `public/resume/`. It uses Playwright's Chromium.

## Credits

The 3D star cluster on the home page is by Sebastian Sosnowski, under CC Attribution: [Star cluster (15k stars) on Sketchfab](https://sketchfab.com/3d-models/star-cluster-15k-stars-model-51148b78a37a4a72b22d8e06f4293e07).
