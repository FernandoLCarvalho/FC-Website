import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Locator, Page } from "@playwright/test";
import { en } from "../src/chat/content/en";
import { es } from "../src/chat/content/es";
import { pt } from "../src/chat/content/pt";
import { COPY, LOCALES } from "./copy";
import { test, expect } from "./fixtures";
import { NavBar } from "./pages/nav-bar";

const CONTENT = { en, es, pt };

const QUESTIONS = {
  en: {
    free: "Which databases does he know?",
    sensitive: "What is his salary?",
  },
  pt: {
    free: "Quais bancos de dados ele conhece?",
    sensitive: "Qual é o salário dele?",
  },
  es: {
    free: "¿Qué bases de datos conoce?",
    sensitive: "¿Cuál es su salario?",
  },
} as const;

type LocaleCode = (typeof LOCALES)[number];

const isTouchDevice = (page: Page) =>
  page.evaluate(() => matchMedia("(pointer: coarse)").matches);

function chat(page: Page, locale: LocaleCode = "en") {
  const copy = COPY[locale];
  const dialog = page.getByRole("dialog", { name: copy.CHAT_TITLE });
  const launcher = page.getByRole("button", { name: copy.CHAT_LAUNCHER });
  const input = dialog.getByRole("textbox", { name: copy.CHAT_INPUT });
  const log = dialog.getByRole("log");

  // On touch devices the input would open the on-screen keyboard.
  const expectEntryFocused = async () =>
    expect((await isTouchDevice(page)) ? dialog : input).toBeFocused();

  return {
    dialog,
    launcher,
    input,
    expectEntryFocused,
    log,
    send: dialog.getByRole("button", { name: copy.CHAT_SEND, exact: true }),
    close: dialog.getByRole("button", { name: copy.CHAT_CLOSE }),
    chips: dialog.getByRole("list").getByRole("button"),
    answer: (text: string) => log.getByText(text, { exact: true }),
    async open() {
      await launcher.click();
      await expectEntryFocused();
    },
    async ask(question: string) {
      await input.fill(question);
      await input.press("Enter");
    },
  };
}

function countChatRequests(page: Page) {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/chat")) requests.push(request.url());
  });

  return requests;
}

// The rate limit is per visitor, so every test is a different one.
test.beforeEach(async ({ page }, testInfo) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": testInfo.testId });
});

for (const locale of LOCALES) {
  test.describe(`chat (${locale})`, () => {
    const content = CONTENT[locale];

    test.beforeEach(async ({ page }) => {
      await page.goto(`/${locale}`);
    });

    test("opens on request, closes with × or Esc and returns focus", async ({
      page,
    }) => {
      const { dialog, launcher, close, chips, answer, open } = chat(page, locale);
      await expect(dialog).toHaveCount(0);

      await open();
      await expect(answer(COPY[locale].CHAT_GREETING)).toBeVisible();
      await expect(chips).toHaveText(Object.values(content.suggestions));
      await expect(dialog.getByRole("link")).toHaveText(["WhatsApp", "Email"]);
      // A trial click fails when something else, like the footer, covers the target.
      for (const link of await dialog.getByRole("link").all()) {
        const { height } = (await link.boundingBox())!;
        await link.click({ trial: true, position: { x: 12, y: height - 3 } });
      }

      await close.click();
      await expect(dialog).toHaveCount(0);
      await expect(launcher).toBeFocused();

      await open();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      await expect(launcher).toBeFocused();
    });

    test("answers a suggestion without any request", async ({ page }) => {
      const requests = countChatRequests(page);
      const { chips, answer, open, expectEntryFocused } = chat(page, locale);
      await open();

      await chips.filter({ hasText: content.suggestions.stack }).click();

      await expect(answer(content.answers.stack)).toBeVisible();
      await expect(chips).toHaveCount(4);
      await expectEntryFocused();
      expect(requests).toEqual([]);
    });

    test("answers free, unknown and sensitive questions", async ({ page }) => {
      const { input, answer, open, ask } = chat(page, locale);
      await open();

      await ask(QUESTIONS[locale].free);
      await expect(answer(content.answers.back_end)).toBeVisible();
      await expect(input).toHaveValue("");

      await ask("xyzzy plugh?");
      await expect(answer(content.answers.unknown)).toBeVisible();

      await ask(QUESTIONS[locale].sensitive);
      await expect(answer(content.answers.salary)).toBeVisible();
    });

    test("keeps suggestions and contacts when the request fails", async ({
      page,
    }) => {
      await page.route("**/api/chat", (route) =>
        route.fulfill({ status: 500, body: "" }),
      );
      const { dialog, chips, answer, open, ask } = chat(page, locale);
      await open();

      await ask(QUESTIONS[locale].free);
      await expect(answer(content.answers.unavailable)).toBeVisible();

      await chips.first().click();
      await expect(answer(content.answers.overview)).toBeVisible();
      await expect(dialog.getByRole("link")).toHaveCount(2);
    });
  });
}

async function holdReplies(page: Page) {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/chat", async (route) => {
    await held;
    await route.continue();
  });

  return () => release();
}

test("shows that it is waiting and sends one question at a time", async ({
  page,
}) => {
  const requests = countChatRequests(page);
  const release = await holdReplies(page);
  await page.goto("/en");
  const { input, send, log, answer, open, ask } = chat(page);
  await open();

  await ask(QUESTIONS.en.free);
  await expect(log.getByText(COPY.en.CHAT_TYPING)).toBeAttached();
  await ask("What has he built?");
  await expect(send).toHaveAttribute("aria-disabled", "true");
  await expect(input).toHaveValue("What has he built?");
  expect(requests).toHaveLength(1);

  release();
  await expect(answer(en.answers.back_end)).toBeVisible();
  await expect(log.getByText(COPY.en.CHAT_TYPING)).toHaveCount(0);
  await expect(input).toHaveAttribute("maxlength", "300");
});

test("sends with the button and ignores blank text", async ({ page }) => {
  const requests = countChatRequests(page);
  await page.goto("/en/about");
  const { input, send, answer, open } = chat(page);
  await open();

  await input.fill("   ");
  await expect(send).toHaveAttribute("aria-disabled", "true");
  await input.press("Enter");
  // Playwright treats aria-disabled as disabled; a visitor can still click it.
  await send.click({ force: true });
  await expect(input).toHaveValue("   ");
  expect(requests).toHaveLength(0);

  await input.fill(QUESTIONS.en.free);
  await send.click();
  await expect(answer(en.answers.back_end)).toBeVisible();
  await expect(input).toHaveValue("");
  await expect(send).toHaveAttribute("aria-disabled", "true");
  expect(requests).toHaveLength(1);
});

test("typing does not render React again", async ({ page }) => {
  // Stands in for React DevTools, which production builds also report to.
  await page.addInitScript(() => {
    let commits = 0;
    Object.assign(window, {
      reactCommits: () => commits,
      __REACT_DEVTOOLS_GLOBAL_HOOK__: {
        supportsFiber: true,
        inject: () => 1,
        onCommitFiberRoot: () => commits++,
        onCommitFiberUnmount: () => {},
      },
    });
  });
  await page.goto("/en/about");
  const { input, send, open } = chat(page);
  await open();
  const commits = () =>
    page.evaluate(() =>
      (window as unknown as { reactCommits: () => number }).reactCommits(),
    );

  // The first letter enables the send button: one render.
  const opened = await commits();
  await input.pressSequentially("W");
  await expect(send).toHaveAttribute("aria-disabled", "false");
  const enabled = await commits();
  expect(enabled).toBeGreaterThan(opened);

  await input.pressSequentially("hich databases does he know?");
  await expect(input).toHaveValue(QUESTIONS.en.free);
  expect(await commits()).toBe(enabled);
});

test("keeps waiting for the answer while the panel is closed", async ({
  page,
}) => {
  const release = await holdReplies(page);
  await page.goto("/en");
  const { dialog, launcher, log, answer, open, ask } = chat(page);
  await open();
  await ask(QUESTIONS.en.free);
  await expect(log.getByText(COPY.en.CHAT_TYPING)).toBeAttached();

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(launcher).toBeFocused();
  const reply = page.waitForResponse("**/api/chat");
  release();
  await reply;

  await open();
  await expect(answer(en.answers.back_end)).toBeVisible();
  await expect(log.getByText(COPY.en.CHAT_TYPING)).toHaveCount(0);
});

test("does not show the same answer twice in a row", async ({ page }) => {
  await page.goto("/en");
  const { log, chips, answer, open, ask } = chat(page);
  await open();

  await ask(QUESTIONS.en.free);
  await expect(answer(en.answers.back_end)).toBeVisible();
  await ask(QUESTIONS.en.free);
  await expect(answer(en.repeated)).toBeVisible();
  await expect(answer(en.answers.back_end)).toHaveCount(1);

  await chips.filter({ hasText: en.suggestions.stack }).click();
  await expect(answer(en.answers.stack)).toBeVisible();
  await expect(log.getByText(en.repeated)).toHaveCount(1);

  await new NavBar(page).selectLocale("pt");
  await expect(chat(page, "pt").answer(pt.repeated)).toBeVisible();
});

test("shows both answers when the question covers two topics", async ({
  page,
}) => {
  await page.goto("/en");
  const { answer, open, ask } = chat(page);
  await open();

  await ask("Does he use AWS and automated tests?");

  await expect(answer(en.answers.cloud)).toBeVisible();
  await expect(answer(en.answers.testing)).toBeVisible();
});

test("survives a failed panel download and retries on the next click", async ({
  page,
}) => {
  const CHUNKS = "**/_next/static/chunks/**";
  await page.goto("/en/about");
  await page.waitForLoadState("networkidle");
  const { dialog, launcher, open } = chat(page);
  let aborted = 0;
  await page.route(CHUNKS, (route) => {
    aborted += 1;
    return route.abort();
  });

  await launcher.click();
  await expect.poll(() => aborted).toBeGreaterThan(0);
  await expect(launcher).toHaveAttribute("aria-expanded", "false");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.unroute(CHUNKS);
  await open();
});

test("answers in the site language, whatever the question's", async ({
  page,
}) => {
  await page.goto("/pt");
  const { answer, open, ask } = chat(page, "pt");
  await open();

  await ask(QUESTIONS.en.free);
  await expect(answer(pt.answers.back_end)).toBeVisible();

  await ask("explode");
  await expect(answer(pt.answers.unknown)).toBeVisible();
});

async function tabTo(page: Page, target: Locator, key = "Tab") {
  for (let presses = 0; presses < 40; presses += 1) {
    await page.keyboard.press(key);
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  await expect(target).toBeFocused();
}

test("works with the keyboard only", async ({ page }) => {
  await page.goto("/en/about");
  const { dialog, launcher, input, chips, answer, expectEntryFocused } =
    chat(page);

  await tabTo(page, launcher);
  await page.keyboard.press("Enter");
  await expectEntryFocused();
  if (await isTouchDevice(page)) await tabTo(page, input);

  await page.keyboard.type(QUESTIONS.en.free);
  await page.keyboard.press("Enter");
  await expect(answer(en.answers.back_end)).toBeVisible();

  // Sending moved the focus to the dialog on touch devices: the chips come next.
  const towardsChips = (await isTouchDevice(page)) ? "Tab" : "Shift+Tab";
  await expectEntryFocused();
  await tabTo(
    page,
    chips.filter({ hasText: en.suggestions.location }),
    towardsChips,
  );
  await page.keyboard.press("Space");
  await expect(answer(en.answers.location)).toBeVisible();
  await expectEntryFocused();

  await tabTo(page, dialog.getByRole("link", { name: "Email" }));
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(launcher).toBeFocused();
});

test("keeps the conversation across pages and languages until a reload", async ({
  page,
  viewport,
}) => {
  await page.goto("/en");
  const nav = new NavBar(page);
  const english = chat(page);
  await english.open();
  await english.chips.first().click();

  const isPhone = (viewport?.width ?? 0) < 640;
  if (isPhone) await nav.hamburger.click();
  await nav.link("About me").click();
  await expect(page).toHaveURL(/\/en\/about$/);
  if (isPhone) {
    await expect(english.dialog).toHaveCount(0);
    await english.open();
  }
  await expect(english.answer(en.answers.overview)).toBeVisible();

  await nav.selectLocale("pt");
  const portuguese = chat(page, "pt");
  await expect(portuguese.answer(pt.answers.overview)).toBeVisible();
  await expect(portuguese.chips).toHaveCount(4);

  await page.reload();
  await expect(portuguese.launcher).toBeVisible();
  await expect(portuguese.dialog).toHaveCount(0);
  await portuguese.open();
  await expect(portuguese.answer(pt.answers.overview)).toHaveCount(0);
  await expect(portuguese.chips).toHaveCount(5);
});

test("the open chat follows a language switch", async ({ page }) => {
  const requests = countChatRequests(page);
  await page.goto("/en");
  const nav = new NavBar(page);
  const english = chat(page);
  await english.open();
  await english.chips.filter({ hasText: en.suggestions.stack }).click();
  await english.ask(QUESTIONS.en.sensitive);
  await expect(english.answer(en.answers.salary)).toBeVisible();

  await nav.selectLocale("pt");
  const portuguese = chat(page, "pt");
  for (const text of [
    COPY.pt.CHAT_GREETING,
    pt.suggestions.stack,
    pt.answers.stack,
    pt.answers.salary,
  ]) {
    await expect(portuguese.answer(text)).toBeVisible();
  }
  await expect(portuguese.answer(QUESTIONS.en.sensitive)).toBeVisible();
  await expect(portuguese.chips).toHaveText(
    Object.entries(pt.suggestions)
      .filter(([topic]) => topic !== "stack")
      .map(([, text]) => text),
  );
  await expect(portuguese.input).not.toBeFocused();
  expect(requests).toHaveLength(1);

  await nav.selectLocale("en");
  await expect(english.answer(en.suggestions.stack)).toBeVisible();
  await expect(english.answer(en.answers.stack)).toBeVisible();
  await expect(english.answer(en.answers.salary)).toBeVisible();
  expect(requests).toHaveLength(1);

  await english.close.click();
  await expect(english.launcher).toBeFocused();
});

test("a reply that arrives after a language switch uses the new language", async ({
  page,
}) => {
  const release = await holdReplies(page);
  await page.goto("/en");
  const english = chat(page);
  await english.open();
  await english.ask(QUESTIONS.en.free);
  await expect(english.log.getByText(COPY.en.CHAT_TYPING)).toBeAttached();

  await new NavBar(page).selectLocale("es");
  const spanish = chat(page, "es");
  await expect(spanish.log.getByText(COPY.es.CHAT_TYPING)).toBeAttached();

  release();
  await expect(spanish.answer(es.answers.back_end)).toBeVisible();
});

async function overlaps(launcher: Locator, others: Locator) {
  const a = (await launcher.boundingBox())!;
  const found: string[] = [];
  for (const other of await others.all()) {
    const b = (await other.boundingBox())!;
    const apart =
      a.x + a.width <= b.x ||
      b.x + b.width <= a.x ||
      a.y + a.height <= b.y ||
      b.y + b.height <= a.y;
    if (!apart) found.push(await other.innerText());
  }

  return found;
}

// Resume, LinkedIn, GitHub, Email and WhatsApp.
const CONTACT_COUNT = 5;

const SMALL_SCREENS = [
  { width: 360, height: 640 },
  { width: 375, height: 667 },
  { width: 320, height: 568 },
];

async function scrollToEnd(page: Page) {
  await page.evaluate(() => {
    for (const element of [document.scrollingElement!, ...document.querySelectorAll("main section")]) {
      element.scrollTop = element.scrollHeight;
    }
  });
}

test("the launcher covers neither the contact buttons nor the footer text", async ({
  page,
}) => {
  for (const locale of LOCALES) {
    for (const path of ["", "/about", "/projects"]) {
      await page.goto(`/${locale}${path}`);
      await page.evaluate(() => document.fonts.ready);
      const { launcher } = chat(page, locale);
      const footerText = page.getByRole("contentinfo").locator("span");
      const contacts = page.getByRole("main").getByRole("link");

      if (!path) {
        await expect(contacts).toHaveCount(CONTACT_COUNT);
        expect(await overlaps(launcher, contacts)).toEqual([]);
      }
      await scrollToEnd(page);
      if (!path) expect(await overlaps(launcher, contacts)).toEqual([]);
      expect(await overlaps(launcher, footerText), `/${locale}${path}`).toEqual([]);
    }
  }
});

for (const size of SMALL_SCREENS) {
  test(`the launcher leaves the contact buttons free at ${size.width}x${size.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    for (const locale of LOCALES) {
      await page.goto(`/${locale}`);
      await page.evaluate(() => document.fonts.ready);
      const { launcher } = chat(page, locale);
      const contacts = page.getByRole("main").getByRole("link");

      await expect(contacts).toHaveCount(CONTACT_COUNT);
      expect(await overlaps(launcher, contacts), `${locale}, start`).toEqual([]);
      await scrollToEnd(page);
      expect(await overlaps(launcher, contacts), `${locale}, end`).toEqual([]);
    }
  });
}

test("scrolls the whole panel on a very low screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto("/en/about");
  const { dialog, log, answer, open, chips } = chat(page);
  await open();
  await chips.first().click();

  await expect(answer(en.answers.overview)).toBeInViewport();
  const [panelBox, logBox] = [(await dialog.boundingBox())!, (await log.boundingBox())!];
  expect(logBox.height).toBeGreaterThan(panelBox.height);
  await dialog.getByRole("link", { name: "Email" }).click({ trial: true });
});

function topElementIsInside(target: Locator, selector: string) {
  return target.evaluate((element, within) => {
    const box = element.getBoundingClientRect();
    const top = document.elementFromPoint(
      box.x + box.width / 2,
      box.y + box.height / 2,
    );
    return Boolean(top?.closest(within));
  }, selector);
}

test("the menu drawer covers the chat and suspends it", async ({
  page,
  viewport,
}) => {
  test.skip((viewport?.width ?? 0) >= 640, "drawer only below 640px");
  await page.goto("/en/about");
  const nav = new NavBar(page);
  const root = page.locator("[data-chat-root]");
  const { launcher } = chat(page);
  expect(await topElementIsInside(launcher, "[data-chat-root]")).toBe(true);

  await nav.hamburger.click();
  await expect(nav.closeButton).toBeVisible();
  await expect(root).toHaveAttribute("inert", "");
  expect(await topElementIsInside(launcher, "[data-chat-root]")).toBe(false);

  await page.keyboard.press("Escape");
  await expect(root).not.toHaveAttribute("inert", "");
});

type Size = { width: number; height: number };

function edges(target: Locator) {
  return target.evaluate((element) => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return { left, top, right, bottom };
  });
}

/** Full width, from the visible bottom edge of the header to the screen bottom. */
async function expectSheet(
  page: Page,
  { width, height }: Size,
  locale: LocaleCode = "en",
) {
  await expect(async () => {
    const sheet = await edges(chat(page, locale).dialog);
    const header = await edges(page.getByRole("banner"));
    const offsets = [
      sheet.left,
      sheet.right - width,
      sheet.top - Math.max(0, header.bottom),
      sheet.bottom - height,
    ];
    expect(Math.max(...offsets.map(Math.abs))).toBeLessThanOrEqual(1);
  }).toPass({ timeout: 5_000 });
}

const scrollTop = (page: Page) => page.evaluate(() => window.scrollY);

async function wheelDown(page: Page) {
  await page.mouse.move(100, 300);
  await page.mouse.wheel(0, 200);
}

const PHONE = { width: 393, height: 852 };

for (const size of [{ width: 360, height: 640 }, PHONE, { width: 320, height: 568 }]) {
  test(`fills the screen below the header at ${size.width}x${size.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto("/en/about");
    const nav = new NavBar(page);
    const { dialog, launcher, input, close, open } = chat(page);

    await open();
    await expectSheet(page, size);
    await nav.languageSelect.click({ trial: true });
    await nav.hamburger.click({ trial: true });
    await dialog.getByRole("link", { name: "Email" }).click({ trial: true });
    const fontSize = await input.evaluate((el) => getComputedStyle(el).fontSize);
    expect(parseFloat(fontSize)).toBeGreaterThanOrEqual(16);
    await close.click();

    await page.evaluate(() => window.scrollTo(0, 500));
    await open();
    await expectSheet(page, size);
    expect((await edges(dialog)).top).toBe(0);

    await wheelDown(page);
    await page.waitForTimeout(200);
    expect(await scrollTop(page)).toBe(500);

    await close.click();
    await expect(launcher).toBeFocused();
    expect(await scrollTop(page)).toBe(500);
    await wheelDown(page);
    await expect.poll(() => scrollTop(page)).toBeGreaterThan(500);
  });
}

for (const { size, width, gap } of [
  { size: { width: 768, height: 1024 }, width: 380, gap: 16 },
  { size: { width: 863, height: 360 }, width: 440, gap: 8 },
  { size: { width: 1440, height: 900 }, width: 380, gap: 16 },
]) {
  test(`stays a floating panel at ${size.width}x${size.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto("/en/about");
    const { dialog, open } = chat(page);
    await open();

    const panel = await edges(dialog);
    expect(panel.right - panel.left).toBeCloseTo(width, 0);
    expect(size.height - panel.bottom).toBeCloseTo(gap, 0);
    await expect(page.locator("[data-page-content]")).not.toHaveAttribute("inert");
    await wheelDown(page);
    await expect.poll(() => scrollTop(page)).toBeGreaterThan(0);
  });
}

/** iOS shrinks and moves only the visual viewport. */
async function setVisualViewport(
  page: Page,
  height: number,
  offsetTop: number,
  scale = 1,
) {
  await page.evaluate(
    (values) => {
      const viewport = window.visualViewport!;
      for (const [name, value] of Object.entries(values)) {
        Object.defineProperty(viewport, name, { value, configurable: true });
      }
      viewport.dispatchEvent(new Event("resize"));
    },
    { height, offsetTop, scale },
  );
}

test("the sheet makes room for the on-screen keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 720 });
  await page.goto("/en/about");
  const { dialog, input, answer, chips, open } = chat(page);
  const privacy = dialog.getByText(COPY.en.CHAT_PRIVACY);
  const email = dialog.getByRole("link", { name: "Email" });
  const shadow = () => dialog.evaluate((el) => getComputedStyle(el).boxShadow);
  await open();
  await chips.filter({ hasText: en.suggestions.overview }).click();
  await chips.filter({ hasText: en.suggestions.location }).click();
  await expect(privacy).toBeVisible();

  // Header still visible: nothing may be painted behind it.
  await setVisualViewport(page, 435, 0);
  await expectSheet(page, { width: 393, height: 435 });
  expect(await shadow()).toBe("none");
  await expect(privacy).toBeHidden();
  await expect(email).toBeHidden();

  // Safari pans the header away: the background continues above the sheet.
  await setVisualViewport(page, 385, 120);
  await expect.poll(async () => (await edges(dialog)).top).toBeCloseTo(120, 0);
  expect((await edges(dialog)).bottom).toBeCloseTo(505, 0);
  expect((await edges(input)).bottom).toBeLessThanOrEqual(505);
  expect(await shadow()).toContain("0px -120px 0px 0px");
  await expect(privacy).toBeHidden();
  await expect(answer(en.suggestions.location)).toBeInViewport({ ratio: 1 });

  await setVisualViewport(page, 720, 0);
  await expectSheet(page, { width: 393, height: 720 });
  expect(await shadow()).toBe("none");
  await expect(privacy).toBeVisible();
  await expect(email).toBeVisible();
});

test("sending on a touch device closes the keyboard and shows the contacts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 720 });
  await page.goto("/en/about");
  test.skip(!(await isTouchDevice(page)), "touch devices only");
  const { dialog, input, answer, open, ask } = chat(page);
  const email = dialog.getByRole("link", { name: "Email" });
  await open();
  await input.focus();
  await setVisualViewport(page, 385, 0);
  await expect(email).toBeHidden();

  await ask(QUESTIONS.en.sensitive);
  await expect(input).not.toBeFocused();
  await expect(dialog).toBeFocused();
  // The device closes the keyboard when the input loses focus.
  await setVisualViewport(page, 720, 0);
  await expect(answer(en.answers.salary)).toBeInViewport();
  await email.click({ trial: true });
});

test("a pinch zoom does not move the sheet", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/about");
  const { dialog, open } = chat(page);
  await open();
  await expectSheet(page, PHONE);

  await setVisualViewport(page, PHONE.height / 2, 200, 2);
  await expectSheet(page, PHONE);
  await expect(dialog.getByText(COPY.en.CHAT_PRIVACY)).toBeVisible();
});

test("on phones the sheet closes on another page, not on a language switch", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en");
  const nav = new NavBar(page);
  const english = chat(page);
  await english.open();
  await english.chips.filter({ hasText: en.suggestions.stack }).click();

  await nav.hamburger.click();
  await nav.link("About me").click();
  await expect(page).toHaveURL(/\/en\/about$/);
  await expect(english.dialog).toHaveCount(0);
  await expect(english.launcher).toBeVisible();
  await expect(english.launcher).not.toBeFocused();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await expect(page.locator("[data-page-content]")).not.toHaveAttribute("inert");
  expect(await scrollTop(page)).toBe(0);

  await english.open();
  await expect(english.answer(en.answers.stack)).toBeVisible();
  await nav.selectLocale("pt");
  await expect(chat(page, "pt").answer(pt.answers.stack)).toBeVisible();
  await expectSheet(page, PHONE, "pt");
});

test("a short screen without a keyboard keeps the contacts", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 400 });
  await page.goto("/en/about");
  const { dialog, open } = chat(page);
  await open();

  await expect(dialog.getByText(COPY.en.CHAT_PRIVACY)).toBeVisible();
  await dialog.getByRole("link", { name: "Email" }).click({ trial: true });
});

test("the sheet and the menu drawer suspend the page independently", async ({
  page,
}) => {
  await page.setViewportSize(PHONE);
  await page.goto("/en/about");
  const nav = new NavBar(page);
  const pageContent = page.locator("[data-page-content]");
  const main = page.locator("main");
  const { dialog, close, open } = chat(page);

  await open();
  await expect(pageContent).toHaveAttribute("inert", "");
  await nav.hamburger.click();
  await expect(main).toHaveAttribute("inert", "");
  await nav.closeButton.click();
  await expect(dialog).toBeVisible();
  await expect(pageContent).toHaveAttribute("inert", "");
  await wheelDown(page);
  await page.waitForTimeout(200);
  expect(await scrollTop(page)).toBe(0);

  await close.click();
  await expect(pageContent).not.toHaveAttribute("inert");
  await expect(main).not.toHaveAttribute("inert");
  await wheelDown(page);
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(0);
});

test("the open chat follows a resize across the phone breakpoint", async ({
  page,
}) => {
  const landscape = { width: 852, height: 393 };
  await page.setViewportSize(PHONE);
  await page.goto("/en/about");
  const pageContent = page.locator("[data-page-content]");
  const { dialog, open } = chat(page);
  await open();
  // Both are open when the drawer closes itself on the wider screen.
  await new NavBar(page).hamburger.click();

  await page.setViewportSize(landscape);
  await expect(pageContent).not.toHaveAttribute("inert");
  await expect(page.locator("main")).not.toHaveAttribute("inert");
  expect((await edges(dialog)).left).toBeGreaterThan(0);
  await wheelDown(page);
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(0);

  await page.setViewportSize(PHONE);
  await expect(pageContent).toHaveAttribute("inert", "");
  await expectSheet(page, PHONE);
});

test.describe("client bundle", () => {
  test.skip(({ isMobile }) => isMobile, "one build, one check");

  const SERVER_ONLY = [
    "TYPESAFE_API_KEY",
    "CHAT_PROVIDER",
    "api.typesafe.ai",
    "jev-1.16.0",
    "small talk with no question",
    "portfolio website type questions",
    "pretensao salarial",
  ];
  const ANSWER_MARK = "working as a developer since 2022. He builds";

  test("has no secret and no answer-selection code", () => {
    const root = fileURLToPath(new URL("../.next/static", import.meta.url));
    const files = readdirSync(root, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(js|map|json)$/.test(file))
      .map((file) => readFileSync(`${root}/${file}`, "utf8"));
    const bundle = files.join("\n");

    expect(bundle).toContain(ANSWER_MARK);
    for (const text of SERVER_ONLY) expect(bundle).not.toContain(text);
  });

  test("downloads the answers only when the panel is opened", async ({
    page,
  }) => {
    const scripts: Promise<string>[] = [];
    page.on("response", (response) => {
      if (response.url().endsWith(".js")) scripts.push(response.text());
    });
    const loaded = async () => (await Promise.all(scripts)).join("\n");

    await page.goto("/en");
    await page.waitForLoadState("networkidle");
    expect(await loaded()).not.toContain(ANSWER_MARK);

    await chat(page).open();
    await expect.poll(loaded).toContain(ANSWER_MARK);
  });
});
