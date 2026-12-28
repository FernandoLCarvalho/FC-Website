import { expect, test } from "@playwright/test";
import posthog from "posthog-js";
import { trackChatOpened } from "../../src/analytics/events";
import { initAnalytics } from "../../src/analytics/init";
import {
  answerSuggestion,
  askQuestion,
  resetConversation,
} from "../../src/components/chat/conversation/store";
import { buildContactOptions } from "../../src/components/home/contactOptions";
import { contact } from "../../src/constants/contact";

const original = {
  init: posthog.init,
  capture: posthog.capture,
  fetch: globalThis.fetch,
  phone: contact.whatsAppPhoneNumber,
};
let events: unknown[][] = [];

test.beforeEach(() => {
  events = [];
  posthog.capture = (...args: unknown[]) => {
    events.push(args);
    return undefined;
  };
  posthog.__loaded = true;
});

test.afterEach(() => {
  posthog.init = original.init;
  posthog.capture = original.capture;
  posthog.__loaded = false;
  globalThis.fetch = original.fetch;
  contact.whatsAppPhoneNumber = original.phone;
  delete process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  delete process.env.NEXT_PUBLIC_POSTHOG_HOST;
  resetConversation();
});

function initCalls() {
  const calls: unknown[][] = [];
  posthog.init = ((...args: unknown[]) => {
    calls.push(args);
    return posthog;
  }) as typeof posthog.init;
  initAnalytics();

  return calls;
}

function replyWith(topics: string[], status = 200) {
  globalThis.fetch = async () => Response.json({ topics }, { status });
}

test("does not start without both variables", () => {
  expect(initCalls()).toEqual([]);

  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN = "phc_test";
  expect(initCalls()).toEqual([]);

  delete process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://posthog.invalid";
  expect(initCalls()).toEqual([]);
});

test("captures nothing when PostHog did not start", () => {
  posthog.__loaded = false;

  trackChatOpened();
  answerSuggestion("stack");

  expect(events).toEqual([]);
});

test("starts anonymous, with nothing read from the page", () => {
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN = "phc_test";
  process.env.NEXT_PUBLIC_POSTHOG_HOST = "https://posthog.invalid";

  const calls = initCalls();

  expect(calls).toHaveLength(1);
  expect(calls[0][0]).toBe("phc_test");
  expect(calls[0][1]).toMatchObject({
    api_host: "https://posthog.invalid",
    cookieless_mode: "always",
    person_profiles: "never",
    capture_pageview: "history_change",
    capture_pageleave: true,
    autocapture: false,
    capture_heatmaps: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_external_dependency_loading: true,
  });
});

test("names the channel of each contact and the language of the resume", () => {
  contact.whatsAppPhoneNumber = "5562999999999";

  for (const option of buildContactOptions((key) => key, "pt")) {
    option.onClick();
  }

  expect(events).toEqual([
    ["resume_downloaded", { locale: "pt" }],
    ["contact_clicked", { channel: "linkedin" }],
    ["contact_clicked", { channel: "github" }],
    ["contact_clicked", { channel: "email" }],
    ["contact_clicked", { channel: "whatsapp" }],
  ]);
});

test("reports a chat opening and a tapped suggestion", () => {
  trackChatOpened();
  answerSuggestion("location");

  expect(events).toEqual([
    ["chat_opened", undefined],
    ["chat_suggestion_clicked", { topic: "location" }],
  ]);
});

test("sends only the subject of a typed question, once", async () => {
  const typed = "Meu e-mail é visitante@example.com, ele usa AWS?";

  replyWith(["cloud", "testing"]);
  await askQuestion(typed, "pt");
  replyWith(["unknown"]);
  await askQuestion("xyzzy segredo", "pt");
  replyWith([], 500);
  await askQuestion("outra coisa privada", "pt");

  expect(events).toEqual([
    ["chat_question_asked", { topic: "cloud" }],
    ["chat_question_asked", { topic: "unknown" }],
    ["chat_question_asked", { topic: "unknown" }],
  ]);
  const sent = JSON.stringify(events);
  for (const text of [typed, "visitante@", "segredo", "privada"]) {
    expect(sent).not.toContain(text);
  }
});
