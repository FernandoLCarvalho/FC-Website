import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import { DESKTOP_NAV_MEDIA_QUERY } from "@/constants/navigation";
import { setIsOpen } from "../conversation/openState";

// Outside React: a language switch remounts the widget on the same page.
let lastPage: string | undefined;

/** The phone sheet would hide the new page; the floating panel does not. */
export function useCloseOnPageChange() {
  const page = usePathname().replace(/^\/[^/]+/, ""); // without the locale

  useLayoutEffect(() => {
    const changed = lastPage !== undefined && lastPage !== page;
    lastPage = page;
    if (changed && !window.matchMedia(DESKTOP_NAV_MEDIA_QUERY).matches) {
      setIsOpen(false);
    }
  }, [page]);
}
