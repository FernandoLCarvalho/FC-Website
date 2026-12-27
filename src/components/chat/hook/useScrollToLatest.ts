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

    const showLatest = () => {
      // On very low screens the panel scrolls instead of the log.
      for (const scroller of [log, log.parentElement!]) {
        scroller.scrollTop +=
          latest.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top;
      }
    };
    showLatest();

    // The on-screen keyboard can push the latest question out of view.
    let height = log.clientHeight;
    const logSize = new ResizeObserver(() => {
      if (log.clientHeight < height) showLatest();
      height = log.clientHeight;
    });
    logSize.observe(log);
    return () => logSize.disconnect();
  }, [exchanges]);

  return ref;
}
