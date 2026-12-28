import type { PostHogConfig } from "posthog-js/dist/module.slim";
import { lookUpCountry } from "./country";
import { trackPageviews } from "./pageviews";
import {
  connectQueue,
  startQueue,
  stopQueue,
  type AnalyticsClient,
} from "./queue";
import { scrub } from "./scrub";

type PostHogClient = AnalyticsClient & {
  init(token: string, config: Partial<PostHogConfig>): unknown;
};

// The slim build leaves out autocapture, replay, surveys and other extensions.
const downloadPostHog = async (): Promise<PostHogClient> =>
  (await import("posthog-js/dist/module.slim")).default;

function whenPageIsReady(task: () => void) {
  const whenIdle = () => {
    if (window.requestIdleCallback) {
      window.requestIdleCallback(task, { timeout: 2000 });
    } else {
      window.setTimeout(task, 1); // Safari has no requestIdleCallback.
    }
  };

  if (document.readyState === "complete") whenIdle();
  else window.addEventListener("load", whenIdle, { once: true });
}

/**
 * Anonymous measurement: no cookie or storage, no identify and nothing read
 * from the page. Without the two variables nothing starts or downloads.
 */
export function initAnalytics(download = downloadPostHog) {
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

  startQueue();
  trackPageviews();
  whenPageIsReady(async () => {
    try {
      const [posthog, country] = await Promise.all([
        download(),
        lookUpCountry(),
      ]);
      posthog.init(token, {
        api_host: host,
        defaults: "2026-08-30",
        // Also needs "Cookieless tracking" enabled in the PostHog project.
        cookieless_mode: "always",
        person_profiles: "never",
        capture_pageview: false, // See trackPageviews.
        // Would copy click ids out of the address; the queue keeps the utm_*.
        save_campaign_params: false,
        before_send: scrub,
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
      connectQueue(
        posthog,
        country ? { $geoip_country_code: country } : {},
      );
    } catch {
      // A failed download only costs the measurement.
      stopQueue();
    }
  });
}
