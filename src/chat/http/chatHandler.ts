import type { AnswerSelector } from "../domain/answerSelector";
import { decideReply } from "../domain/decideReply";
import { parseQuestion } from "../domain/validate";
import { isJson, isSameOrigin, readBody, visitorKey } from "./guards";
import type { RateLimiter } from "./rateLimiter";

const HEADERS = { "Cache-Control": "no-store" };

function fail(status: number) {
  return Response.json({ error: "unavailable" }, { status, headers: HEADERS });
}

function parseJsonObject(text: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** Never logs: the question, the key and the visitor's address stay private. */
export function createChatHandler({
  getSelector,
  limiter,
}: {
  getSelector: () => AnswerSelector | null;
  limiter: RateLimiter;
}) {
  return async function handleChat(request: Request): Promise<Response> {
    if (!isSameOrigin(request)) return fail(403);
    if (!isJson(request)) return fail(415);
    if (!limiter.take(visitorKey(request))) return fail(429);

    const text = await readBody(request);
    if (text === null) return fail(413);
    const body = parseJsonObject(text);
    const question = parseQuestion(body?.question);
    if (!question) return fail(400);

    // Only helps with follow-ups, so an invalid one is dropped.
    const previousQuestion =
      parseQuestion(body?.previousQuestion) ?? undefined;

    const selector = getSelector();
    if (!selector) return fail(503);

    try {
      const selection = await selector.select({
        question,
        previousQuestion,
      });
      const reply = decideReply(selection);
      return Response.json(reply, { headers: HEADERS });
    } catch {
      return fail(502);
    }
  };
}
