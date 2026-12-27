import type { Locale } from "@/utils/i18n/locale";
import type { ReplyTopicId, TopicId } from "../topics";
import type { Selection } from "./answerSelector";

export const FIT_THRESHOLD = 0.5;
export const SECOND_TOPIC_THRESHOLD = 0.2;
export const LANGUAGE_THRESHOLD = 0.6;

export const SENSITIVE_TOPIC_IDS: ReadonlySet<TopicId> = new Set<TopicId>([
  "volpie_internal",
  "opportunities",
  "salary",
  "personal",
  "instructions",
]);

export type Reply = { topics: ReplyTopicId[]; locale: Locale };

type Candidate = [TopicId, number];

function rankedCandidates({ topics }: Selection) {
  return (Object.entries(topics) as Candidate[]).sort((a, b) => b[1] - a[1]);
}

function decideTopics(selection: Selection): ReplyTopicId[] {
  const [first, second] = rankedCandidates(selection);
  if (!first) return ["unknown"];

  const candidates =
    second && second[1] >= SECOND_TOPIC_THRESHOLD
      ? [first[0], second[0]]
      : [first[0]];

  // A sensitive topic wins over everything, including a low fit.
  const sensitive = candidates.find((id) => SENSITIVE_TOPIC_IDS.has(id));
  if (sensitive) return [sensitive];

  return selection.fits < FIT_THRESHOLD ? ["unknown"] : candidates;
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
