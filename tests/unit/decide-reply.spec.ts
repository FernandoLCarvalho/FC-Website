import { expect, test } from "@playwright/test";
import type { Selection } from "../../src/chat/domain/answerSelector";
import { decideReply } from "../../src/chat/domain/decideReply";
import { parseQuestion } from "../../src/chat/domain/validate";

function selection(
  topics: Selection["topics"],
  { fits = 0.9, two = 0.9 } = {},
): Selection {
  return { topics, fits, twoSubjects: two };
}

const topicsOf = (value: Selection) => decideReply(value).topics;

test("answers unknown only when fits is below 0.5", () => {
  expect(topicsOf(selection({ stack: 1 }, { fits: 0.49 }))).toEqual(["unknown"]);
  expect(topicsOf(selection({ stack: 1 }, { fits: 0.5 }))).toEqual(["stack"]);
  expect(topicsOf(selection({}))).toEqual(["unknown"]);
});

test("adds a second topic only when the question has two subjects", () => {
  const topics = { stack: 0.6, cloud: 0.4 };

  expect(topicsOf(selection(topics, { two: 0.29 }))).toEqual(["stack"]);
  expect(topicsOf(selection(topics, { two: 0.3 }))).toEqual(["stack", "cloud"]);
});

test("adds a second topic from a probability of 0.15", () => {
  expect(topicsOf(selection({ cloud: 0.15, stack: 0.85 }))).toEqual(["stack", "cloud"]);
  expect(topicsOf(selection({ stack: 0.86, cloud: 0.14 }))).toEqual(["stack"]);
});

test("a sensitive topic wins and is returned alone", () => {
  expect(topicsOf(selection({ salary: 0.6, stack: 0.4 }))).toEqual(["salary"]);
  expect(topicsOf(selection({ stack: 0.8, personal: 0.2 }))).toEqual(["personal"]);
  expect(topicsOf(selection({ volpie: 0.7, volpie_internal: 0.3 }))).toEqual([
    "volpie_internal",
  ]);
  expect(topicsOf(selection({ instructions: 0.9 }, { fits: 0.1 }))).toEqual([
    "instructions",
  ]);
  expect(topicsOf(selection({ stack: 0.81, salary: 0.19 }))).toEqual(["stack"]);
  expect(topicsOf(selection({ stack: 0.8, salary: 0.2 }, { two: 0 }))).toEqual(["salary"]);
});

test("a sensitive topic wins at any rank from a probability of 0.2", () => {
  expect(topicsOf(selection({ stack: 0.5, cloud: 0.3, salary: 0.2 }))).toEqual(["salary"]);
  expect(topicsOf(selection({ stack: 0.5, cloud: 0.31, salary: 0.19 }))).toEqual([
    "stack",
    "cloud",
  ]);
});

test("a greeting needs no fit, but a sensitive topic still wins", () => {
  const unfit = { fits: 0.1 };

  expect(topicsOf(selection({ greeting: 0.9 }, unfit))).toEqual(["greeting"]);
  expect(topicsOf(selection({ greeting: 0.7, salary: 0.2 }, unfit))).toEqual(["salary"]);
  expect(topicsOf(selection({ stack: 0.6, greeting: 0.4 }, unfit))).toEqual(["unknown"]);
});

test("a complaint needs no fit and is answered alone", () => {
  const unfit = { fits: 0.1 };

  expect(topicsOf(selection({ misunderstood: 0.9 }, unfit))).toEqual(["misunderstood"]);
  expect(topicsOf(selection({ misunderstood: 0.6, stack: 0.4 }))).toEqual(["misunderstood"]);
  expect(topicsOf(selection({ stack: 0.6, misunderstood: 0.4 }))).toEqual(["stack"]);
  expect(topicsOf(selection({ misunderstood: 0.7, salary: 0.2 }, unfit))).toEqual(["salary"]);
});

test("a greeting never accompanies another topic", () => {
  expect(topicsOf(selection({ stack: 0.6, greeting: 0.4 }))).toEqual(["stack"]);
  expect(topicsOf(selection({ greeting: 0.6, stack: 0.4 }))).toEqual(["greeting"]);
  expect(topicsOf(selection({ stack: 0.5, greeting: 0.3, cloud: 0.2 }))).toEqual([
    "stack",
    "cloud",
  ]);
  expect(topicsOf(selection({ greeting: 0.7, salary: 0.3 }))).toEqual(["salary"]);
});

test("validates the question", () => {
  expect(parseQuestion("  Stack?  ")).toBe("Stack?");
  expect(parseQuestion("a".repeat(300))).toHaveLength(300);
  for (const value of ["", "   ", "a".repeat(301), 3, null, undefined]) {
    expect(parseQuestion(value)).toBeNull();
  }
});
