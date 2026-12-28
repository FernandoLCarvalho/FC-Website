import type { CaptureResult } from "posthog-js/dist/module.slim";

/*
 * The last stop before an event leaves. Addresses can carry personal data, so
 * only the path and the campaign stay, and of a referrer only its origin.
 */

/** The first two would name the wrong page; the last is what someone searched. */
const REMOVED = new Set(["title", "$prev_pageview_pathname", "ph_keyword"]);
const ADDRESS = /^[a-z][a-z\d+.-]*:\/\//i;

function cleanAddress(key: string, value: string) {
  try {
    const url = new URL(value);
    if (key.endsWith("referrer")) return `${url.protocol}//${url.host}`;

    url.hash = "";
    for (const name of [...url.searchParams.keys()]) {
      if (!name.startsWith("utm_")) url.searchParams.delete(name);
    }

    return url.href;
  } catch {
    return ""; // Not readable, so not sent.
  }
}

function clean(properties: Record<string, unknown>) {
  for (const [key, value] of Object.entries(properties)) {
    if (REMOVED.has(key)) delete properties[key];
    else if (typeof value === "string") {
      if (ADDRESS.test(value)) properties[key] = cleanAddress(key, value);
    } else if (value && typeof value === "object") {
      clean(value as Record<string, unknown>);
    }
  }
}

export function scrub(event: CaptureResult | null) {
  if (event) clean(event as unknown as Record<string, unknown>);

  return event;
}
