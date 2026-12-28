import { gunzipSync } from "node:zlib";
import { en } from "../src/chat/content/en";
import { COPY } from "./copy";
import { test, expect } from "./fixtures";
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
  // The chat limits questions per visitor.
  await page.setExtraHTTPHeaders({ "x-forwarded-for": testInfo.testId });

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

  // Leaving, without unloading the page that still has to be read.
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent("pagehide")),
  );
  await expect.poll(names).toContain("$pageleave");

  for (const { properties } of events) {
    expect(properties).toMatchObject({
      $current_url: `${new URL(baseURL!).origin}/en?utm_source=linkedin`,
      $referrer: "http://search.test",
      distinct_id: "$posthog_cookieless",
    });
    expect(properties).not.toHaveProperty("title");
    expect(properties).not.toHaveProperty("$prev_pageview_pathname");
  }
  expect(events[0].properties.utm_source).toBe("linkedin");
  expect(payloads.join("\n")).not.toMatch(/zanzibar|databases/);
});
