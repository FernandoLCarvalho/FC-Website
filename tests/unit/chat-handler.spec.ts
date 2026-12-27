import { expect, test } from "@playwright/test";
import { offlineSelector } from "../../src/chat/adapters/offline/selector";
import type { AnswerSelector } from "../../src/chat/domain/answerSelector";
import { createChatHandler } from "../../src/chat/http/chatHandler";
import { createRateLimiter, RATE_WINDOW_MS } from "../../src/chat/http/rateLimiter";

const ORIGIN = "https://site.test";

function request(
  body: BodyInit = JSON.stringify({ question: "What has he built?" }),
  headers: Record<string, string> = {},
) {
  return new Request(`${ORIGIN}/api/chat`, {
    method: "POST",
    headers: { origin: ORIGIN, "content-type": "application/json", ...headers },
    body,
    duplex: "half",
  } as RequestInit);
}

function handler(selector: AnswerSelector | null = offlineSelector) {
  return createChatHandler({
    getSelector: () => selector,
    limiter: createRateLimiter(),
  });
}

test("returns ids only, never cached", async () => {
  const response = await handler()(request());

  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual({ topics: ["projects"] });
});

test("rejects cross-origin requests", async () => {
  const headers: Record<string, string>[] = [
    { origin: "https://evil.test" },
    { origin: "null" },
    { origin: "" },
    { "sec-fetch-site": "cross-site" },
  ];

  for (const extra of headers) {
    expect((await handler()(request(undefined, extra))).status).toBe(403);
  }
});

test("accepts the public host forwarded by a proxy", async () => {
  const response = await handler()(
    request(undefined, { origin: "https://public.test", "x-forwarded-host": "public.test" }),
  );

  expect(response.status).toBe(200);
});

test("only accepts JSON with a valid question", async () => {
  const handle = handler();

  expect((await handle(request(undefined, { "content-type": "text/plain" }))).status).toBe(415);
  for (const body of ["{", "null", "[]", "{}", '{"question":"  "}']) {
    expect((await handle(request(body))).status, body).toBe(400);
  }
});

test("caps the body, with or without Content-Length", async () => {
  const large = JSON.stringify({ question: "Stack?", padding: "a".repeat(5_000) });
  const streamed = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(large));
      controller.close();
    },
  });

  expect((await handler()(request(large, { "content-length": String(large.length) }))).status).toBe(413);
  expect((await handler()(request(streamed))).status).toBe(413);
});

test("accepts 300 characters of multi-byte text", async () => {
  const body = JSON.stringify({ question: "€".repeat(300) });

  expect((await handler()(request(body))).status).toBe(200);
});

test("passes on a valid previous exchange and drops anything invalid", async () => {
  const seen: unknown[] = [];
  const handle = handler({
    select: async (query) => {
      seen.push(query.previous);
      return offlineSelector.select(query);
    },
  });
  const long = "€".repeat(300);
  const cases = [
    { previousQuestion: "  Stack? ", previousTopic: "stack" },
    { previousQuestion: long, previousTopic: "nonsense" },
    { previousQuestion: "Stack?", previousTopic: "unknown" },
    { previousTopic: "stack" },
    { previousQuestion: "  ", previousTopic: "stack" },
    { previousQuestion: 3 },
    { previousQuestion: "a".repeat(301) },
  ];

  for (const extra of cases) {
    const body = JSON.stringify({ question: long, ...extra });
    expect((await handle(request(body))).status).toBe(200);
  }

  expect(seen).toEqual([
    { question: "Stack?", topic: "stack" },
    { question: long, topic: undefined },
    { question: "Stack?", topic: undefined },
    undefined,
    undefined,
    undefined,
    undefined,
  ]);
});

test("limits each visitor to 10 requests per 10 minutes", async () => {
  let now = 0;
  const handle = createChatHandler({
    getSelector: () => offlineSelector,
    limiter: createRateLimiter(() => now),
  });
  const from = (ip: string) => handle(request(undefined, { "x-forwarded-for": ip }));

  for (let i = 0; i < 10; i += 1) expect((await from("1.1.1.1")).status).toBe(200);
  const limited = await from("1.1.1.1");
  expect(limited.status).toBe(429);
  expect(limited.headers.get("cache-control")).toBe("no-store");
  expect((await from("2.2.2.2")).status).toBe(200);

  now = RATE_WINDOW_MS;
  expect((await from("1.1.1.1")).status).toBe(200);
});

test("reports a provider that is off or failing, without details", async () => {
  const failing: AnswerSelector = {
    select: async () => {
      throw new Error("secret detail");
    },
  };

  expect((await handler(null)(request())).status).toBe(503);
  const response = await handler(failing)(request());
  expect(response.status).toBe(502);
  expect(await response.text()).toBe('{"error":"unavailable"}');
});
