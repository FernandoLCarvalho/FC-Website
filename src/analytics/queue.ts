/*
 * PostHog is downloaded after the page is ready. Until then events wait here,
 * each with the page and the moment it happened.
 */
export type AnalyticsClient = {
  capture(
    event: string,
    properties: Record<string, string>,
    options: { timestamp: Date },
  ): unknown;
};

type Call = Parameters<AnalyticsClient["capture"]>;

/** Undefined, with no client either, while analytics is off. */
let pending: Call[] | undefined;
let client: AnalyticsClient | undefined;
let campaign: Record<string, string> = {};

export function startQueue() {
  client = undefined;
  pending = [];
  // Kept for the visit: the address may change before PostHog can read it.
  campaign = Object.fromEntries(
    [...new URL(window.location.href).searchParams].filter(([name]) =>
      name.startsWith("utm_"),
    ),
  );
}

export function capture(event: string, properties?: Record<string, string>) {
  if (!pending && !client) return;

  const url = new URL(window.location.href);
  url.hash = "";
  const call: Call = [
    event,
    {
      ...campaign,
      $current_url: url.href,
      $pathname: url.pathname,
      ...properties,
    },
    { timestamp: new Date() },
  ];

  if (client) client.capture(...call);
  else pending!.push(call);
}

/** Sends what waited, in order, and everything from now on. */
export function connectQueue(next: AnalyticsClient) {
  pending?.forEach((call) => next.capture(...call));
  pending = undefined;
  client = next;
}

export function stopQueue() {
  pending = undefined;
  client = undefined;
}
