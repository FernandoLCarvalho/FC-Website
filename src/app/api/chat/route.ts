import "server-only";
import { createAnswerSelector } from "@/chat/createAnswerSelector";
import { createChatHandler } from "@/chat/http/chatHandler";
import { createRateLimiter } from "@/chat/http/rateLimiter";

export const maxDuration = 10;

export const POST = createChatHandler({
  getSelector: () => createAnswerSelector(process.env),
  limiter: createRateLimiter(),
});
