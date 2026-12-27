import { useLayoutEffect, useRef } from "react";

/** Puts the latest question at the top, so a long answer is read from its start. */
export function useScrollToLatest(exchanges: readonly unknown[]) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const log = ref.current;
    const latest = Array.from(
      log?.querySelectorAll("[data-exchange]") ?? [],
    ).at(-1);
    if (!log || !latest) return;

    // On very low screens the panel scrolls instead of the log.
    for (const scroller of [log, log.parentElement!]) {
      scroller.scrollTop +=
        latest.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top;
    }
  }, [exchanges]);

  return ref;
}
