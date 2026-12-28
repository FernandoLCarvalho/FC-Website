"use client";

import {
  lazy,
  Suspense,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { trackChatOpened } from "@/analytics/events";
import {
  getIsOpen,
  getServerIsOpen,
  setIsOpen,
  subscribe,
} from "./conversation/openState";
import { useCloseOnPageChange } from "./hook/useCloseOnPageChange";
import ChatLauncher from "./launcher";
import PanelBoundary from "./panelBoundary";

// The panel and the answers are only downloaded on first open.
// A lazy component remembers a failure, so every retry needs a new one.
const createPanel = () => lazy(() => import("./panel"));

export default function ChatWidget() {
  const isOpen = useSyncExternalStore(subscribe, getIsOpen, getServerIsOpen);
  // False again after a language switch remounts the widget.
  const [openedHere, setOpenedHere] = useState(false);
  const [ChatPanel, setChatPanel] = useState(createPanel);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  useCloseOnPageChange();

  const open = () => {
    // The launcher can be clicked again while the panel is still downloading.
    if (!isOpen) trackChatOpened();
    setOpenedHere(true);
    setIsOpen(true);
  };

  const close = () => {
    // The launcher is hidden while the panel exists, so unmount before focusing.
    flushSync(() => setIsOpen(false));
    launcherRef.current?.focus();
  };

  const handlePanelError = () => {
    setIsOpen(false);
    setChatPanel(createPanel);
  };

  return (
    <div data-chat-root>
      <ChatLauncher
        ref={launcherRef}
        expanded={isOpen}
        controls={panelId}
        onClick={open}
      />
      {isOpen && (
        <PanelBoundary onError={handlePanelError}>
          <Suspense>
            <ChatPanel
              id={panelId}
              onClose={close}
              takeFocus={openedHere}
            />
          </Suspense>
        </PanelBoundary>
      )}
    </div>
  );
}
