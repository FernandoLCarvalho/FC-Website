import { gunzipSync } from "node:zlib";
import { en } from "../src/chat/content/en";
import { COPY } from "./copy";
import { test, expect } from "./fixtures";
import { NavBar } from "./pages/nav-bar";
import { POSTHOG_HOST } from "./posthog";

/*
 * The real library in the built site: these fail when something stops being
 * connected to it, which the unit tests cannot see.
 */

type Sent = { event: string; properties: Record<string, unknown> };

const QUESTION = "Which databases does he know, zanzibar?";
const REFERRER = "http://search.test/results?q=zanzibar";

test("measures the visit, the contacts and the chat, and nothing personal", async ({
  page,
  baseURL,
}, testInfo) => {
  const payloads: string[] = [];
  const events: Sent[] = [];
  await page.route(`${POSTHOG_HOST}/**`, async (route) => {
    let body = route.request().postDataBuffer();
    if (body) {
      if (body[0] === 0x1f && body[1] === 0x8b) body = gunzipSync(body);
      const text = body.toString("utf8");
      payloads.push(text);
      // One event, a list of them, or a batch.
      const parsed = [JSON.parse(text) as Sent | Sent[] | { batch: Sent[] }];
      events.push(
        ...parsed.flat().flatMap((item) => ("batch" in item ? item.batch : item)),
      );
    }
    await route.fulfill({
      contentType: "application/json",
      headers: {
        "access-control-allow-origin": new URL(baseURL!).origin,
        "access-control-allow-credentials": "true",
      },
      body: '{"status":1}',
    });
  });
  await page.addInitScript((referrer) => {
    // PostHog drops what an automated browser sends.
    for (const name of ["webdriver", "userAgentData"]) {
      Object.defineProperty(Navigator.prototype, name, {
        get: () => undefined,
        configurable: true,
      });
    }
    Object.defineProperty(Document.prototype, "referrer", {
      get: () => referrer,
      configurable: true,
    });
    // Contacts are clicked without leaving the page.
    window.addEventListener(
      "click",
      (event) => {
        const link = (event.target as Element).closest("a");
        const href = link?.getAttribute("href") ?? "";
        if (/^(https?:|mailto:)|\.pdf$/.test(href)) event.preventDefault();
      },
      true,
    );
  }, REFERRER);
  await page.setExtraHTTPHeaders({
    // The chat limits questions per visitor.
    "x-forwarded-for": testInfo.testId,
    // What Vercel adds in production.
    "x-vercel-ip-country": "BR",
  });

  await page.goto("/en?utm_source=linkedin&email=zanzibar%40example.com#zanzibar");
  const main = page.getByRole("main");
  for (const name of [
    COPY.en.RESUME_CTA,
    "LinkedIn",
    "GitHub",
    "Email",
    "WhatsApp",
  ]) {
    await main.getByRole("link", { name }).click();
  }
  await page.getByRole("button", { name: COPY.en.CHAT_LAUNCHER }).click();
  const dialog = page.getByRole("dialog", { name: COPY.en.CHAT_TITLE });
  await dialog
    .getByRole("button", { name: en.suggestions.stack, exact: true })
    .click();
  await dialog.getByRole("textbox").fill(QUESTION);
  await dialog.getByRole("textbox").press("Enter");
  await expect(
    dialog.getByText(en.answers.back_end, { exact: true }),
  ).toBeVisible();
  await dialog.getByRole("link", { name: "Email" }).click();

  const names = () =>
    events.map(({ event, properties }) =>
      [event, properties.channel ?? properties.topic ?? properties.locale]
        .filter(Boolean)
        .join(" "),
    );
  await expect
    .poll(names, { timeout: 15_000 })
    .toEqual([
      "$pageview",
      "resume_downloaded en",
      "contact_clicked linkedin",
      "contact_clicked github",
      "contact_clicked email",
      "contact_clicked whatsapp",
      "chat_opened",
      "chat_suggestion_clicked stack",
      "chat_question_asked back_end",
      "contact_clicked email",
    ]);

  // Leaving from another page, without unloading what still has to be read.
  // This link drops the campaign from the address.
  await page.keyboard.press("Escape");
  const nav = new NavBar(page);
  if (await nav.hamburger.isVisible()) await nav.hamburger.click();
  await nav.link("About me").click();
  await expect.poll(() => names().slice(10)).toEqual(["$pageview"]);
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent("pagehide")),
  );
  await expect.poll(names).toContain("$pageleave");

  const origin = new URL(baseURL!).origin;
  for (const [index, { properties }] of events.entries()) {
    expect(properties).toMatchObject({
      $current_url:
        index < 10 ? `${origin}/en?utm_source=linkedin` : `${origin}/en/about`,
      utm_source: "linkedin",
      $geoip_country_code: "BR",
      $referrer: "http://search.test",
      distinct_id: "$posthog_cookieless",
    });
    expect(properties).not.toHaveProperty("title");
    expect(properties).not.toHaveProperty("$prev_pageview_pathname");
  }
  expect(payloads.join("\n")).not.toMatch(/zanzibar|databases/);
});

test("answers with no country outside Vercel", async ({ request }) => {
  const response = await request.get("/api/country", { maxRedirects: 0 });

  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toBe("no-store");
  expect(await response.json()).toEqual({ country: null });
});
