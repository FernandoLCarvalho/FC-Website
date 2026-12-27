import type { ReplyTopicId, TopicId } from "../topics";
import type { Selection } from "./answerSelector";
import type { Locale } from "./locale";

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

/** The likeliest topic, then every other one likely enough to be shown. */
function rankedCandidates({ topics }: Selection): TopicId[] {
  return (Object.entries(topics) as [TopicId, number][])
    .sort((a, b) => b[1] - a[1])
    .filter(([, odds], rank) => rank === 0 || odds >= SECOND_TOPIC_THRESHOLD)
    .map(([id]) => id);
}

function decideTopics(selection: Selection): ReplyTopicId[] {
  const candidates = rankedCandidates(selection);

  // A sensitive topic wins over everything, including a low fit.
  const sensitive = candidates.find((id) => SENSITIVE_TOPIC_IDS.has(id));
  if (sensitive) return [sensitive];

  const [first, ...others] = candidates;
  if (!first || selection.fits < FIT_THRESHOLD) return ["unknown"];
  if (first === "greeting") return ["greeting"];

  const second = others.find((id) => id !== "greeting");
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
