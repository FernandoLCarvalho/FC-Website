import { useLayoutEffect, useRef } from "react";

/** Puts the latest question at the top, so a long answer is read from its start. */
export function useScrollToLatest(exchanges: readonly unknown[]) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scroller = ref.current;
    const latest = Array.from(
      scroller?.querySelectorAll("[data-exchange]") ?? [],
    ).at(-1);
    if (!scroller || !latest) return;

    scroller.scrollTop +=
      latest.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
  }, [exchanges]);

  return ref;
}
