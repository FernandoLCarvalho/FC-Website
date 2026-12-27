/** Ids shared by the server and the client. Keep this file free of server rules. */
export const TOPIC_IDS = [
  "greeting",
  "about_bot",
  "overview",
  "volpie",
  "f3s",
  "volpie_internal",
  "projects",
  "nutribuilder",
  "lexdesk",
  "perceptual_eq",
  "this_site",
  "stack",
  "other_tech",
  "front_end",
  "back_end",
  "cloud",
  "architecture",
  "testing",
  "ai_work",
  "ai_products",
  "education",
  "studies",
  "languages",
  "location",
  "music",
  "resume",
  "contact",
  "opportunities",
  "salary",
  "personal",
  "instructions",
  "other_work",
  "misunderstood",
] as const;

export type TopicId = (typeof TOPIC_IDS)[number];

/** What the API may return: a topic, or "unknown" when nothing fits. */
export type ReplyTopicId = TopicId | "unknown";

/** Every text the guide can show. "unavailable" only happens in the browser. */
export type AnswerId = ReplyTopicId | "unavailable";

export const SUGGESTED_TOPIC_IDS = [
  "overview",
  "projects",
  "stack",
  "ai_work",
  "location",
] as const satisfies readonly TopicId[];

export type SuggestedTopicId = (typeof SUGGESTED_TOPIC_IDS)[number];

export const MAX_QUESTION_LENGTH = 300;
