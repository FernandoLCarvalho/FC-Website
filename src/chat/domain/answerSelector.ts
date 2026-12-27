import type { TopicId } from "../topics";
import type { Locale } from "./locale";

export type Selection = {
  /** Probability of each candidate topic, from 0 to 1. */
  topics: Partial<Record<TopicId, number>>;
  /** Probability that some topic really covers the question. */
  fits: number;
  /** Probability that the question asks about two different subjects. */
  twoSubjects: number;
  language: { code: Locale | "other"; probability: number };
};

/** Port: reads a question and rates the approved topics. It never writes text. */
export type AnswerSelector = {
  select(question: string): Promise<Selection>;
};
