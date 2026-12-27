import type { ReplyTopicId, TopicId } from "../topics";
import type { Selection } from "./answerSelector";

export const FIT_THRESHOLD = 0.5;
export const TWO_SUBJECTS_THRESHOLD = 0.3;
export const SECOND_TOPIC_THRESHOLD = 0.15;
export const SENSITIVE_THRESHOLD = 0.2;

export const SENSITIVE_TOPIC_IDS: ReadonlySet<TopicId> = new Set<TopicId>([
  "volpie_internal",
  "opportunities",
  "salary",
  "personal",
  "instructions",
]);

/** They ask for no information: no fit needed, and no second answer. */
export const STANDALONE_TOPIC_IDS: ReadonlySet<TopicId> = new Set<TopicId>([
  "greeting",
  "misunderstood",
]);

export type Reply = { topics: ReplyTopicId[] };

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
  if (STANDALONE_TOPIC_IDS.has(first)) return [first];
  if (!first || fits < FIT_THRESHOLD) return ["unknown"];
  if (twoSubjects < TWO_SUBJECTS_THRESHOLD) return [first];

  // Doubt between topics is not enough: the gate above has to be open too.
  const second = others.find(
    (id) =>
      !STANDALONE_TOPIC_IDS.has(id) &&
      !SENSITIVE_TOPIC_IDS.has(id) &&
      topics[id]! >= SECOND_TOPIC_THRESHOLD,
  );
  return second ? [first, second] : [first];
}

export function decideReply(selection: Selection): Reply {
  return { topics: decideTopics(selection) };
}
