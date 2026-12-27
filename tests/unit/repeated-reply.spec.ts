import { expect, test } from "@playwright/test";
import type { AnswerId, SuggestedTopicId } from "../../src/chat/topics";
import { isRepeatedReply } from "../../src/components/chat/conversation/isRepeatedReply";

const typed = (...topics: AnswerId[]) => ({
  id: 0,
  question: "Question?",
  reply: { topics },
});
const tapped = (topic: SuggestedTopicId) => ({
  id: 0,
  suggestion: topic,
  reply: { topics: [topic] },
});

test("is a repeat when a typed question gets the same topics again", () => {
  expect(isRepeatedReply(typed("stack"), typed("stack"))).toBe(true);
  expect(isRepeatedReply(typed("stack"), tapped("stack"))).toBe(true);
});

test("ignores the order of two topics", () => {
  expect(
    isRepeatedReply(typed("cloud", "testing"), typed("testing", "cloud")),
  ).toBe(true);
});

test("is not a repeat when the topics differ", () => {
  expect(isRepeatedReply(typed("stack"), typed("cloud"))).toBe(false);
  expect(isRepeatedReply(typed("cloud"), typed("cloud", "testing"))).toBe(false);
  expect(isRepeatedReply(typed("cloud", "testing"), typed("cloud"))).toBe(false);
  expect(isRepeatedReply(typed("stack"))).toBe(false);
});

test("always shows the full answer to a tapped suggestion", () => {
  expect(isRepeatedReply(tapped("stack"), tapped("stack"))).toBe(false);
  expect(isRepeatedReply(tapped("stack"), typed("stack"))).toBe(false);
});

test("never applies to topics with nothing to repeat", () => {
  const exempt: AnswerId[] = [
    "greeting",
    "misunderstood",
    "other_tech",
    "unknown",
    "unavailable",
    "volpie_internal",
    "opportunities",
    "salary",
    "personal",
    "instructions",
  ];

  for (const id of exempt) {
    expect(isRepeatedReply(typed(id), typed(id)), id).toBe(false);
  }
  expect(
    isRepeatedReply(typed("stack", "other_tech"), typed("stack", "other_tech")),
  ).toBe(false);
});

test("still applies to a third identical question in a row", () => {
  const [first, second, third] = [
    typed("stack"),
    typed("stack"),
    typed("stack"),
  ];

  expect(isRepeatedReply(second, first)).toBe(true);
  expect(isRepeatedReply(third, second)).toBe(true);
});
