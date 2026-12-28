import { expect, test } from "@playwright/test";
import { lookUpCountry } from "../../src/analytics/country";
import { trackChatOpened } from "../../src/analytics/events";
import { initAnalytics } from "../../src/analytics/init";
import { connectQueue, stopQueue } from "../../src/analytics/queue";
import { scrub } from "../../src/analytics/scrub";
import { GET as countryRoute } from "../../src/app/api/country/route";
import {
  answerSuggestion,
  askQuestion,
  resetConversation,
} from "../../src/components/chat/conversation/store";
import { buildContactOptions } from "../../src/components/home/contactOptions";
import { contact } from "../../src/constants/contact";

const ENTRY = "https://site.test/en?utm_source=linkedin#top";
const original = {
  fetch: globalThis.fetch,
  phone: contact.whatsAppPhoneNumber,
};

type Sent = [string, Record<string, string>, { timestamp: Date }];

test.afterEach(() => {
  stopQueue();
  globalThis.fetch = original.fetch;
  contact.whatsAppPhoneNumber = original.phone;
  delete process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
  Reflect.deleteProperty(globalThis, "window");
  Reflect.deleteProperty(globalThis, "document");
  resetConversation();
});

const inBrazil = async () => Response.json({ country: "BR" });

/** Just enough of a browser, and a PostHog that only records. */
function start({
  readyState = "complete",
  fails = false,
  country = inBrazil as typeof fetch,
} = {}) {
  const sent: Sent[] = [];
  const registered: Record<string, string>[] = [];
  const lookups: string[] = [];
  globalThis.fetch = (input, init) => {
    lookups.push(String(input));
    return country(input, init);
  };
  const inits: unknown[][] = [];
  const listeners: Record<string, () => void> = {};
  const location = new URL(ENTRY);
  const go = (_data: unknown, _title: string, url: string) => {
    location.href = new URL(url, location.href).href;
  };
  let idle: (() => unknown) | undefined;
  let downloads = 0;

  Object.assign(globalThis, {
    document: { readyState },
    window: {
      location,
      history: { pushState: go, replaceState: go },
      addEventListener: (name: string, listener: () => void) => {
        listeners[name] = listener;
      },
      requestIdleCallback: (task: () => unknown) => {
        idle = task;
      },
    },
  });
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN = "phc_test";
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://posthog.invalid";

  initAnalytics(async () => {
    downloads += 1;
    if (fails) throw new Error("blocked");

    return {
      init: (...args: unknown[]) => inits.push(args),
      register: (properties: Record<string, string>) =>
        registered.push(properties),
      capture: (...args: Sent) => sent.push(args),
    };
  });

  return {
    sent,
    inits,
    registered,
    lookups,
    listeners,
    location,
    downloads: () => downloads,
    scheduled: () => idle !== undefined,
    navigate: (path: string) =>
      (
        globalThis as unknown as { window: { history: { pushState: typeof go } } }
      ).window.history.pushState(null, "", path),
    /** The browser is idle: PostHog arrives. */
    arrive: async () => {
      await idle!();
    },
  };
}

const named = (sent: Sent[]) =>
  sent.map(([event, properties]) => [
    event,
    properties.channel ?? properties.topic ?? properties.$pathname,
  ]);

test("does not start or download without both variables", () => {
  let downloads = 0;
  let lookups = 0;
  const download = async () => {
    downloads += 1;
    throw new Error("unexpected");
  };
  globalThis.fetch = async () => {
    lookups += 1;
    throw new Error("unexpected");
  };

  // With no browser stubbed, touching one would throw.
  initAnalytics(download);
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN = "phc_test";
  initAnalytics(download);
  delete process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://posthog.invalid";
  initAnalytics(download);
  trackChatOpened();

  expect(downloads).toBe(0);
  // Nor is the country asked for: see the stub that would have been called.
  expect(lookups).toBe(0);
});

test("starts anonymous, with nothing read from the page", async () => {
  const browser = start();
  await browser.arrive();

  expect(browser.inits).toHaveLength(1);
  expect(browser.inits[0][0]).toBe("phc_test");
  // The whole object: turning anything on has to be a decision made here too.
  expect(browser.inits[0][1]).toEqual({
    api_host: "https://posthog.invalid",
    defaults: "2026-08-30",
    cookieless_mode: "always",
    person_profiles: "never",
    capture_pageview: false,
    capture_pageleave: true,
    save_campaign_params: false,
    before_send: scrub,
    autocapture: false,
    rageclick: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_exceptions: false,
    capture_performance: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
    disable_external_dependency_loading: true,
  });
});

test("waits for the page to load before downloading", async () => {
  const browser = start({ readyState: "loading" });
  expect(browser.scheduled()).toBe(false);

  browser.listeners.load();
  expect(browser.downloads()).toBe(0);
  await browser.arrive();

  expect(browser.downloads()).toBe(1);
  expect(named(browser.sent)).toEqual([["$pageview", "/en"]]);
});

test("keeps what happens before the download, once and in order", async () => {
  const browser = start();
  trackChatOpened();
  answerSuggestion("stack");
  browser.navigate("/en/about");
  browser.navigate("/en/about?ref=same-path");
  browser.location.pathname = "/en";
  browser.listeners.popstate();
  const before = Date.now();
  expect(browser.sent).toEqual([]);

  await browser.arrive();
  trackChatOpened();

  expect(named(browser.sent)).toEqual([
    ["$pageview", "/en"],
    ["chat_opened", "/en"],
    ["chat_suggestion_clicked", "stack"],
    ["$pageview", "/en/about"],
    ["$pageview", "/en"],
    ["chat_opened", "/en"],
  ]);
  const [, entry, { timestamp }] = browser.sent[0];
  expect(entry).toEqual({ $current_url: ENTRY, $pathname: "/en" });
  expect(timestamp.getTime()).toBeLessThanOrEqual(before);
});

test("gives the entry campaign and the country to every event", async () => {
  const browser = start();
  // Gone from the address before PostHog arrives.
  browser.navigate("/en/about");
  expect(browser.lookups).toEqual([]);

  await browser.arrive();

  // Registered, so the library's own page leave has them too.
  expect(browser.lookups).toEqual(["/api/country"]);
  expect(browser.registered).toEqual([
    { utm_source: "linkedin", $geoip_country_code: "BR" },
  ]);
});

const noCountry: [string, typeof fetch][] = [
  ["there is no header", async () => Response.json({ country: null })],
  ["the answer is not a code", async () => Response.json({ country: "<b>" })],
  ["the route fails", async () => new Response("no", { status: 500 })],
  ["the request fails", async () => Promise.reject(new TypeError("offline"))],
  [
    "the answer never comes",
    (_input, init) =>
      new Promise((_resolve, reject) => {
        // With no signal it stays pending, and the test times out.
        init?.signal?.addEventListener("abort", () =>
          reject(init.signal!.reason),
        );
      }),
  ],
];

for (const [when, country] of noCountry) {
  test(`sends what waited, with no country, when ${when}`, async () => {
    const browser = start({ country });
    trackChatOpened();

    await browser.arrive();

    expect(browser.registered).toEqual([{ utm_source: "linkedin" }]);
    expect(named(browser.sent)).toEqual([
      ["$pageview", "/en"],
      ["chat_opened", "/en"],
    ]);
  });
}

test("the country route tells the two letters and nothing else", async () => {
  const ask = async (headers: Record<string, string>) => {
    const response = countryRoute(
      new Request("https://site.test/api/country", { headers }),
    );
    expect(response.headers.get("cache-control")).toBe("no-store");
    return response.json();
  };

  expect(
    await ask({
      "x-vercel-ip-country": "BR",
      "x-vercel-ip-city": "Goiania",
      "x-forwarded-for": "203.0.113.7",
    }),
  ).toEqual({ country: "BR" });
  expect(await ask({})).toEqual({ country: null });
  expect(await ask({ "x-vercel-ip-country": "Brazil" })).toEqual({
    country: null,
  });
  globalThis.fetch = async () => Response.json({ country: "PT" });
  expect(await lookUpCountry()).toBe("PT");
});

test("drops everything when the download fails", async () => {
  const browser = start({ fails: true });
  trackChatOpened();

  await browser.arrive();
  trackChatOpened();
  // Nothing may be left waiting for a client that will never come.
  connectQueue({
    register: () => {},
    capture: (...args) => browser.sent.push(args),
  });

  expect(browser.sent).toEqual([]);
});

test("cuts addresses down to the path and the campaign", () => {
  const event = {
    uuid: "1",
    event: "$pageleave",
    properties: {
      $current_url:
        "https://site.test/en?email=a%40b.com&utm_source=linkedin&gclid=1#token",
      $referrer: "https://mail.test/inbox/a%40b.com?q=private",
      $session_entry_url: "https://site.test/pt?name=private",
      $session_entry_referrer: "android-app://com.linkedin.android/private",
      $pathname: "/en",
      title: "Another page",
      $prev_pageview_pathname: "/wrong",
      ph_keyword: "private",
      channel: "email",
    },
    $set_once: {
      $initial_current_url: "https://site.test/?key=private",
      $initial_referrer: "$direct",
    },
  };

  expect(scrub(event)).toEqual({
    uuid: "1",
    event: "$pageleave",
    properties: {
      $current_url: "https://site.test/en?utm_source=linkedin",
      $referrer: "https://mail.test",
      $session_entry_url: "https://site.test/pt",
      $session_entry_referrer: "android-app://com.linkedin.android",
      $pathname: "/en",
      channel: "email",
    },
    $set_once: {
      $initial_current_url: "https://site.test/",
      $initial_referrer: "$direct",
    },
  });
  expect(scrub(null)).toBeNull();
});

test("names the channel of each contact and the language of the resume", async () => {
  contact.whatsAppPhoneNumber = "5562999999999";
  const browser = start();
  await browser.arrive();

  for (const option of buildContactOptions((key) => key, "pt")) {
    option.onClick();
  }

  expect(
    browser.sent
      .slice(1)
      .map(([event, { channel, locale }]) => [event, channel ?? locale]),
  ).toEqual([
    ["resume_downloaded", "pt"],
    ["contact_clicked", "linkedin"],
    ["contact_clicked", "github"],
    ["contact_clicked", "email"],
    ["contact_clicked", "whatsapp"],
  ]);
});

test("sends only the subject of a typed question, once", async () => {
  const typed = "Meu e-mail é visitante@example.com, ele usa AWS?";
  const replyWith = (topics: string[], status = 200) => {
    globalThis.fetch = async () => Response.json({ topics }, { status });
  };
  const browser = start();
  await browser.arrive();

  replyWith(["cloud", "testing"]);
  await askQuestion(typed, "pt");
  replyWith(["unknown"]);
  await askQuestion("xyzzy segredo", "pt");
  replyWith([], 500);
  await askQuestion("outra coisa privada", "pt");

  expect(named(browser.sent.slice(1))).toEqual([
    ["chat_question_asked", "cloud"],
    ["chat_question_asked", "unknown"],
    ["chat_question_asked", "unknown"],
  ]);
  const sent = JSON.stringify(browser.sent);
  for (const text of [typed, "visitante@", "segredo", "privada"]) {
    expect(sent).not.toContain(text);
  }
});
