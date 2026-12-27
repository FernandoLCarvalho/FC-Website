"use client";

import dynamic from "next/dynamic";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import ChatLauncher from "./launcher";

// The panel and the answers are only downloaded on first open.
const ChatPanel = dynamic(() => import("./panel"), { ssr: false });

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const close = () => {
    // The launcher is hidden while the panel exists, so unmount before focusing.
    flushSync(() => setIsOpen(false));
    launcherRef.current?.focus();
  };

  return (
    <div data-chat-root>
      <ChatLauncher
        ref={launcherRef}
        expanded={isOpen}
        controls={panelId}
        onClick={() => setIsOpen(true)}
      />
      {isOpen && <ChatPanel id={panelId} onClose={close} />}
    </div>
  );
}
