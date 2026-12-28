/*
 * The test build measures with these. The .invalid domain never resolves and
 * the fixtures answer for it, so no test reaches PostHog.
 */
export const POSTHOG_HOST = "https://posthog.invalid";
export const POSTHOG_TOKEN = "phc_e2e_fake";
