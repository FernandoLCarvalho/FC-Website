import posthog from "posthog-js";
import type { AnswerId, SuggestedTopicId } from "@/chat/topics";
import type { Locale } from "@/utils/i18n/locale";

/*
 * Every property is an id from a closed list. The chat promises not to keep
 * the conversation: never send what was typed or answered.
 */

export type ContactChannel = "linkedin" | "github" | "email" | "whatsapp";

function capture(event: string, properties?: Record<string, string>) {
  // Not loaded when PostHog is not configured.
  if (posthog.__loaded) posthog.capture(event, properties);
}

export function trackContactClicked(channel: ContactChannel) {
  capture("contact_clicked", { channel });
}

export function trackResumeDownloaded(locale: Locale) {
  capture("resume_downloaded", { locale });
}

export function trackChatOpened() {
  capture("chat_opened");
}

export function trackChatSuggestionClicked(topic: SuggestedTopicId) {
  capture("chat_suggestion_clicked", { topic });
}

/** A request that failed has no subject either. */
export function trackChatQuestionAsked(topic: AnswerId) {
  capture("chat_question_asked", {
    topic: topic === "unavailable" ? "unknown" : topic,
  });
}
