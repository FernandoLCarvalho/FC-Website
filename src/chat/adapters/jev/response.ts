import type { Selection } from "../../domain/answerSelector";
import { TOPIC_IDS } from "../../topics";

type Json = Record<string, unknown>;

function malformed(): never {
  throw new Error("Malformed Jev response");
}

function asObject(value: unknown): Json {
  return value && typeof value === "object" ? (value as Json) : malformed();
}

function asProbability(value: unknown): number {
  return typeof value === "number" && value >= 0 && value <= 1
    ? value
    : malformed();
}

function parseTopics(answer: Json): Selection["topics"] {
  const probabilities = asObject(answer.probabilities);
  const topics: Selection["topics"] = {};

  for (const id of TOPIC_IDS) {
    if (id in probabilities) topics[id] = asProbability(probabilities[id]);
  }

  return Object.keys(topics).length ? topics : malformed();
}

export function parseJevResponse(body: unknown): Selection {
  const answers = asObject(asObject(body).answers);

  return {
    topics: parseTopics(asObject(answers.topic)),
    fits: asProbability(asObject(answers.fits).noul),
    twoSubjects: asProbability(asObject(answers.two).noul),
  };
}
