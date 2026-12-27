import type { AnswerSelector, Selection } from "../../domain/answerSelector";
import { TOPIC_IDS } from "../../topics";
import { KEYWORDS } from "./keywords";
import { guessLanguage } from "./language";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9.#]+/g, " ")
    .replace(/\.(?=\s|$)/g, "")
    .trim();
}

function matches(paddedQuestion: string, keyword: string) {
  return keyword.endsWith("*")
    ? paddedQuestion.includes(` ${keyword.slice(0, -1)}`)
    : paddedQuestion.includes(` ${keyword} `);
}

/** Longer phrases are more specific, so they weigh more. */
function scoreTopics(paddedQuestion: string) {
  return TOPIC_IDS.map((id) => ({
    id,
    score: KEYWORDS[id]
      .filter((keyword) => matches(paddedQuestion, keyword))
      .reduce((total, keyword) => total + keyword.split(" ").length, 0),
  })).filter(({ score }) => score > 0);
}

/** True when parts joined by "and" or punctuation match unrelated topics. */
function hasTwoSubjects(question: string) {
  const parts = question
    .toLowerCase()
    .split(/\s(?:and|e|y)\s|[,;?]/)
    .map((part) => scoreTopics(` ${normalize(part)} `).map(({ id }) => id))
    .filter((ids) => ids.length);

  return parts.some((one) =>
    parts.some((other) => !one.some((id) => other.includes(id))),
  );
}

function select(question: string): Selection {
  const normalized = normalize(question);
  const scored = scoreTopics(` ${normalized} `);
  const total = scored.reduce((sum, { score }) => sum + score, 0);

  return {
    topics: Object.fromEntries(
      scored.map(({ id, score }) => [id, score / total]),
    ),
    fits: total > 0 ? 1 : 0,
    twoSubjects: hasTwoSubjects(question) ? 1 : 0,
    language: guessLanguage(normalized.split(" ")),
  };
}

/** Deterministic keyword matching, for tests and local work. */
export const offlineSelector: AnswerSelector = {
  select: async (question) => select(question),
};
