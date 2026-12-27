import {
  SENSITIVE_TOPIC_IDS,
  STANDALONE_TOPIC_IDS,
} from "@/chat/domain/decideReply";
import type { AnswerId } from "@/chat/topics";
import type { Exchange } from "./store";

/** Their answers carry no information, so showing them again is fine. */
const EXEMPT: ReadonlySet<AnswerId> = new Set<AnswerId>([
  ...STANDALONE_TOPIC_IDS,
  ...SENSITIVE_TOPIC_IDS,
  "other_tech",
  "unknown",
  "unavailable",
]);

/** A typed question that got the same topics as the reply just before it. */
export function isRepeatedReply(
  { suggestion, reply }: Exchange,
  previous?: Exchange,
) {
  if (suggestion || !reply || !previous?.reply) return false;

  const before = previous.reply.topics;

  return (
    reply.topics.length === before.length &&
    reply.topics.every((id) => !EXEMPT.has(id) && before.includes(id))
  );
}
