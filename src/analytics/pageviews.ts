import { capture } from "./queue";

/**
 * The entry page and every change of path. PostHog's own tracking would miss
 * what happens before it is downloaded.
 */
export function trackPageviews() {
  let path = window.location.pathname;
  capture("$pageview");

  const onChange = () => {
    if (window.location.pathname === path) return;
    path = window.location.pathname;
    capture("$pageview");
  };

  for (const method of ["pushState", "replaceState"] as const) {
    const original = window.history[method].bind(window.history);
    window.history[method] = (...args) => {
      original(...args);
      onChange();
    };
  }
  window.addEventListener("popstate", onChange);
}
