import { test, expect } from "./fixtures";
import { COPY, LOCALES } from "./copy";

// The Playwright web server blanks NEXT_PUBLIC_SITE_URL, so the default host applies.
const SITE_URL = "https://fernando-carvalho-eosin.vercel.app";
const IMAGE_URL = `${SITE_URL}/social-preview.png`;
const PAGES = [
  { key: "HOME", path: "" },
  { key: "ABOUT", path: "/about" },
  { key: "PROJECTS", path: "/projects" },
] as const;
const OPEN_GRAPH_LOCALES = { en: "en_US", es: "es_ES", pt: "pt_BR" } as const;

function alternates(path: string) {
  return {
    en: `${SITE_URL}/en${path}`,
    es: `${SITE_URL}/es${path}`,
    pt: `${SITE_URL}/pt${path}`,
    "x-default": `${SITE_URL}/en${path}`,
  };
}

test.describe("metadata", () => {
  for (const { key, path } of PAGES) {
    for (const locale of LOCALES) {
      test(`describes /${locale}${path} to search and link previews`, async ({ page }) => {
        const title = COPY[locale][`META_${key}_TITLE`];
        const description = COPY[locale][`META_${key}_DESCRIPTION`];
        const meta = (selector: string) => page.locator(`meta[${selector}]`);

        const response = await page.goto(`/${locale}${path}`);

        expect((await response?.allHeaders())?.link ?? "").not.toContain("hreflang");
        await expect(page).toHaveTitle(title);
        await expect(meta('name="description"')).toHaveAttribute("content", description);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}/${locale}${path}`);
        for (const [language, href] of Object.entries(alternates(path))) {
          await expect(page.locator(`link[rel="alternate"][hreflang="${language}"]`)).toHaveAttribute("href", href);
        }
        await expect(meta('property="og:title"')).toHaveAttribute("content", title);
        await expect(meta('property="og:site_name"')).toHaveAttribute("content", "Fernando Carvalho Portfolio");
        await expect(meta('property="og:image"')).toHaveAttribute("content", IMAGE_URL);
        await expect(meta('property="og:locale"')).toHaveAttribute("content", OPEN_GRAPH_LOCALES[locale]);
        await expect(meta('name="twitter:card"')).toHaveAttribute("content", "summary_large_image");
      });
    }
  }

  test("serves a sitemap with every page and its languages", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    const xml = await response.text();

    const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(locations.sort()).toEqual(
      PAGES.flatMap(({ path }) => LOCALES.map((locale) => `${SITE_URL}/${locale}${path}`)).sort(),
    );
    for (const { path } of PAGES) {
      for (const [language, href] of Object.entries(alternates(path))) {
        expect(xml).toContain(`hreflang="${language}" href="${href}"`);
      }
    }
  });

  test("allows crawling and links the sitemap", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);
    const robots = await response.text();

    expect(robots).toMatch(/User-Agent: \*\s+Allow: \//i);
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  test("serves the social preview image as PNG", async ({ request }) => {
    const response = await request.get(new URL(IMAGE_URL).pathname);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  });

  test("answers 404 for an unsupported locale", async ({ request }) => {
    const response = await request.get("/fr/about");
    expect(response.status()).toBe(404);
  });
});
