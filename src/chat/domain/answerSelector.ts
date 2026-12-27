import type { TopicId } from "../topics";

export type Selection = {
  /** Probability of each candidate topic, from 0 to 1. */
  topics: Partial<Record<TopicId, number>>;
  /** Probability that some topic really covers the question. */
  fits: number;
  /** Probability that the question asks about two different subjects. */
  twoSubjects: number;
};

/** Port: reads a question and rates the approved topics. It never writes text. */
export type AnswerSelector = {
  select(question: string): Promise<Selection>;
};
