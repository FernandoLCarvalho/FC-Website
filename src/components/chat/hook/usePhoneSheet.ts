import { useLayoutEffect, useRef } from "react";
import { DESKTOP_NAV_MEDIA_QUERY } from "@/constants/navigation";

/** More than any browser toolbar takes, less than any on-screen keyboard. */
const MIN_KEYBOARD_HEIGHT = 150;

/** Fills the visible area below the site header, down to the on-screen keyboard. */
function fitBelowHeader(sheet: HTMLElement) {
  const header = document.querySelector("header");
  const viewport = window.visualViewport;

  const fit = () => {
    const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
    const visibleTop = Math.max(0, viewport?.offsetTop ?? 0);
    const top = Math.max(headerBottom, visibleTop);
    sheet.style.setProperty("--sheet-top", `${top}px`);
    sheet.toggleAttribute("data-header-hidden", headerBottom <= visibleTop);

    // A pinch zoom also shrinks the visual viewport; the CSS height is right then.
    const visible = viewport && viewport.scale <= 1.01 ? viewport : null;
    if (visible) {
      const height = visible.offsetTop + visible.height - top;
      sheet.style.setProperty("--sheet-height", `${height}px`);
    } else {
      sheet.style.removeProperty("--sheet-height");
    }
    const hiddenHeight = visible
      ? document.documentElement.clientHeight - visible.height
      : 0;
    sheet.toggleAttribute("data-keyboard", hiddenHeight > MIN_KEYBOARD_HEIGHT);
  };

  fit();
  const headerSize = new ResizeObserver(fit);
  if (header) headerSize.observe(header);
  const targets = [window, viewport];
  targets.forEach((target) => {
    target?.addEventListener("resize", fit);
    target?.addEventListener("scroll", fit);
  });

  return () => {
    headerSize.disconnect();
    sheet.removeAttribute("data-header-hidden");
    sheet.removeAttribute("data-keyboard");
    targets.forEach((target) => {
      target?.removeEventListener("resize", fit);
      target?.removeEventListener("scroll", fit);
    });
  };
}

/**
 * The menu drawer saves and restores `inert` on main and footer and `overflow`
 * on body. Using other elements here keeps the two independent, in any order.
 */
function suspendPage() {
  const root = document.documentElement;
  const page = document.querySelector<HTMLElement>("[data-page-content]");
  const { scrollX, scrollY } = window;
  const { pathname } = window.location;

  root.style.overflow = "hidden";
  if (page) page.inert = true;

  return () => {
    root.style.overflow = "";
    if (page) page.inert = false;
    // iOS may scroll a locked page to reveal the input.
    if (window.location.pathname === pathname) window.scrollTo(scrollX, scrollY);
  };
}

/** On phones the panel is a sheet that covers the page, except the site header. */
export function usePhoneSheet() {
  const sheetRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const desktop = window.matchMedia(DESKTOP_NAV_MEDIA_QUERY);
    let cleanups: (() => void)[] = [];
    const leave = () => {
      cleanups.forEach((cleanup) => cleanup());
      cleanups = [];
    };
    const sync = () => {
      leave();
      if (!desktop.matches) cleanups = [suspendPage(), fitBelowHeader(sheet)];
    };

    sync();
    desktop.addEventListener("change", sync);
    return () => {
      desktop.removeEventListener("change", sync);
      leave();
    };
  }, []);

  return sheetRef;
}
