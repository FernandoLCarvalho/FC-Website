"use client";

import { lazy, Suspense, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import ChatLauncher from "./launcher";
import PanelBoundary from "./panelBoundary";

// The panel and the answers are only downloaded on first open.
// A lazy component remembers a failure, so every retry needs a new one.
const createPanel = () => lazy(() => import("./panel"));

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [ChatPanel, setChatPanel] = useState(createPanel);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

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
        onClick={() => setIsOpen(true)}
      />
      {isOpen && (
        <PanelBoundary onError={handlePanelError}>
          <Suspense>
            <ChatPanel id={panelId} onClose={close} />
          </Suspense>
        </PanelBoundary>
      )}
    </div>
  );
}
