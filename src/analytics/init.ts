import posthog from "posthog-js";

/**
 * Anonymous measurement: no cookie or storage, no identify and nothing read
 * from the page. Without the two variables nothing starts.
 */
export function initAnalytics() {
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

  if (!token || !host) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        `${token ? "NEXT_PUBLIC_POSTHOG_HOST" : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"} variable required by PostHog is missing or un-configured, this causes events to be silently missed.`,
      );
    }
    return;
  }

  posthog.init(token, {
    api_host: host,
    defaults: "2026-08-30",
    // Also needs "Cookieless tracking" enabled in the PostHog project.
    cookieless_mode: "always",
    person_profiles: "never",
    capture_pageview: "history_change",
    capture_pageleave: true,
    autocapture: false,
    rageclick: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_exceptions: false,
    capture_performance: false,
    disable_session_recording: true,
    disable_surveys: true,
    // No remote settings or scripts: the project cannot turn anything on.
    advanced_disable_flags: true,
    disable_external_dependency_loading: true,
  });
}
