"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, type KeyboardEvent } from "react";
import IconButton from "@components/ui/iconButton";
import type { SuggestedTopicId } from "@/chat/topics";
import Composer from "../composer";
import ContactFooter from "../contactFooter";
import MessageList from "../messageList";
import Suggestions from "../suggestions";
import { useConversation } from "../hook/useConversation";
import { useScrollToLatest } from "../hook/useScrollToLatest";
import styles from "./styles.module.css";

export default function ChatPanel({
  id,
  onClose,
  focusInput = true,
}: {
  id?: string;
  onClose: () => void;
  /** False when the panel comes back by itself, after a language switch. */
  focusInput?: boolean;
}) {
  const t = useTranslations();
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { exchanges, isPending, usedSuggestions, ask, suggest } =
    useConversation();
  const scrollerRef = useScrollToLatest(exchanges);

  useEffect(() => {
    if (focusInput) inputRef.current?.focus();
  }, [focusInput]);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    onClose();
  };

  const handleSuggestion = (topic: SuggestedTopicId) => {
    suggest(topic);
    // The tapped chip disappears; keep focus inside the panel.
    inputRef.current?.focus();
  };

  return (
    <div
      id={id}
      role="dialog"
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

      <Composer inputRef={inputRef} isPending={isPending} onSubmit={ask} />
      <p className={styles.privacy}>{t("CHAT_PRIVACY")}</p>
      <ContactFooter />
    </div>
  );
}
