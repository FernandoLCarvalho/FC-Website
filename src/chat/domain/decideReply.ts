import type { ReplyTopicId, TopicId } from "../topics";
import type { Selection } from "./answerSelector";
import type { Locale } from "./locale";

export const FIT_THRESHOLD = 0.5;
export const TWO_SUBJECTS_THRESHOLD = 0.3;
export const SECOND_TOPIC_THRESHOLD = 0.15;
export const SENSITIVE_THRESHOLD = 0.2;
export const LANGUAGE_THRESHOLD = 0.6;

export const SENSITIVE_TOPIC_IDS: ReadonlySet<TopicId> = new Set<TopicId>([
  "volpie_internal",
  "opportunities",
  "salary",
  "personal",
  "instructions",
]);

export type Reply = { topics: ReplyTopicId[]; locale: Locale };

function decideTopics({
  topics,
  fits,
  twoSubjects,
}: Selection): ReplyTopicId[] {
  const ranked = (Object.entries(topics) as [TopicId, number][]).sort(
    (a, b) => b[1] - a[1],
  );

  // A sensitive topic wins over everything, including a low fit.
  const sensitive = ranked.find(
    ([id, odds], rank) =>
      SENSITIVE_TOPIC_IDS.has(id) && (rank === 0 || odds >= SENSITIVE_THRESHOLD),
  );
  if (sensitive) return [sensitive[0]];

  const [first, ...others] = ranked.map(([id]) => id);
  if (!first || fits < FIT_THRESHOLD) return ["unknown"];
  if (first === "greeting" || twoSubjects < TWO_SUBJECTS_THRESHOLD) {
    return [first];
  }

  // Doubt between topics is not enough: the gate above has to be open too.
  const second = others.find(
    (id) =>
      id !== "greeting" &&
      !SENSITIVE_TOPIC_IDS.has(id) &&
      topics[id]! >= SECOND_TOPIC_THRESHOLD,
  );
  return second ? [first, second] : [first];
}

function decideLocale({ language }: Selection, pageLocale: Locale): Locale {
  return language.code !== "other" && language.probability >= LANGUAGE_THRESHOLD
    ? language.code
    : pageLocale;
}

export function decideReply(selection: Selection, pageLocale: Locale): Reply {
  return {
    topics: decideTopics(selection),
    locale: decideLocale(selection, pageLocale),
  };
}
