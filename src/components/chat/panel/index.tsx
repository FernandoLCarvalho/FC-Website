"use client";

import { useTranslations } from "next-intl";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
} from "react";
import IconButton from "@components/ui/iconButton";
import type { SuggestedTopicId } from "@/chat/topics";
import Composer from "../composer";
import ContactFooter from "../contactFooter";
import MessageList from "../messageList";
import Suggestions from "../suggestions";
import { useConversation } from "../hook/useConversation";
import { usePhoneSheet } from "../hook/usePhoneSheet";
import { useScrollToLatest } from "../hook/useScrollToLatest";
import styles from "./styles.module.css";

// Focusing the input on a touch device would open the on-screen keyboard.
const isTouchDevice = () => window.matchMedia("(pointer: coarse)").matches;

export default function ChatPanel({
  id,
  onClose,
  takeFocus = true,
}: {
  id?: string;
  onClose: () => void;
  /** False when the panel comes back by itself, after a language switch. */
  takeFocus?: boolean;
}) {
  const t = useTranslations();
  const titleId = useId();
  const panelRef = usePhoneSheet();
  const inputRef = useRef<HTMLInputElement>(null);
  const { exchanges, isPending, usedSuggestions, ask, suggest } =
    useConversation();
  const scrollerRef = useScrollToLatest(exchanges);

  const focusPanel = useCallback(() => {
    if (isTouchDevice()) panelRef.current?.focus({ preventScroll: true });
    else inputRef.current?.focus();
  }, [panelRef]);

  useEffect(() => {
    if (takeFocus) focusPanel();
  }, [takeFocus, focusPanel]);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    onClose();
  };

  const handleQuestion = (question: string) => {
    ask(question);
    // On touch devices this closes the keyboard, which hides the contacts.
    focusPanel();
  };

  const handleSuggestion = (topic: SuggestedTopicId) => {
    suggest(topic);
    // The tapped chip disappears; keep focus inside the panel.
    focusPanel();
  };

  return (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      tabIndex={-1}
      aria-labelledby={titleId}
      className={styles.panel}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {t("CHAT_TITLE")}
        </h2>
        <IconButton variant="panelClose" label={t("CHAT_CLOSE")} onClick={onClose}>
          &times;
        </IconButton>
      </div>

      <div ref={scrollerRef} className={styles.scroller}>
        <MessageList exchanges={exchanges} />
        <Suggestions used={usedSuggestions} onSelect={handleSuggestion} />
      </div>

      <Composer
        inputRef={inputRef}
        isPending={isPending}
        onSubmit={handleQuestion}
      />
      <p className={styles.privacy}>{t("CHAT_PRIVACY")}</p>
      <ContactFooter />
    </div>
  );
}
