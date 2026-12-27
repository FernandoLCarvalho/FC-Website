# Fernando Carvalho's website

[![CI](https://github.com/FernandoLCarvalho/FC-Website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/FernandoLCarvalho/FC-Website/actions/workflows/ci.yml)

My portfolio, with a home page, an about page and a projects page in English, Portuguese and Spanish.

Live at <https://fernando-carvalho-eosin.vercel.app>.

## Stack

Next.js 16 (App Router), React 19, TypeScript, CSS Modules, next-intl, Three.js with React Three Fiber and drei, Storybook and Playwright.

## Layout

```text
src/
  app/[locale]/   pages and root layout
  components/     about, home, projects, shell, three (3D scene), ui
  constants/      career, contact, navigation, projects, site and technologies data
  i18n/           locale routing and message loading
  proxy.ts        locale middleware
messages/         translations: en, es, pt
public/           images, the 3D model and the resume PDFs
resume/           HTML and CSS sources of the resumes
e2e/              Playwright tests and visual baselines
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

## Quality

```bash
npm run lint
npm run typecheck
npm run storybook                   # http://127.0.0.1:6006, with the accessibility addon
npx playwright install chromium     # once
npm run test:e2e                    # functional tests, then visual comparisons
```

The browser tests build the site and serve it on port 3100 (`E2E_PORT` changes it). They cover navigation, languages, the home, about and projects pages, the 3D scene, console errors, and accessibility behavior such as control names, keyboard focus and zoom.

CI runs lint, types, a dependency audit, the Storybook build and the functional tests in desktop, mobile and mobile landscape viewports. The visual baselines were captured on macOS, so those comparisons run locally. `npm run test:e2e:update` refreshes them.

## Resumes

`npm run resume:build` renders the HTML in `resume/` to the PDFs in `public/resume/`. It uses Playwright's Chromium.

## Credits

The 3D star cluster on the home page is by Sebastian Sosnowski, under CC Attribution: [Star cluster (15k stars) on Sketchfab](https://sketchfab.com/3d-models/star-cluster-15k-stars-model-51148b78a37a4a72b22d8e06f4293e07).
