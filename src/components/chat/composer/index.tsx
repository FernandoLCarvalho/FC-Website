import { useTranslations } from "next-intl";
import { useState, type FormEvent, type RefObject } from "react";
import { MAX_QUESTION_LENGTH } from "@/chat/topics";
import styles from "./styles.module.css";

export default function Composer({
  inputRef,
  isPending,
  onSubmit,
}: {
  inputRef: RefObject<HTMLInputElement | null>;
  isPending: boolean;
  onSubmit: (question: string) => void;
}) {
  const t = useTranslations();
  const [draft, setDraft] = useState("");
  const question = draft.trim();
  const canSend = Boolean(question) && !isPending;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSend) {
      inputRef.current?.focus();
      return;
    }
    onSubmit(question);
    setDraft("");
  };

  return (
    <form className={styles.composer} onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        className={styles.input}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        aria-label={t("CHAT_INPUT")}
        placeholder={t("CHAT_INPUT")}
        maxLength={MAX_QUESTION_LENGTH}
        enterKeyHint="send"
        autoComplete="off"
      />
      {/* aria-disabled keeps keyboard focus on the button. */}
      <button type="submit" className={styles.send} aria-disabled={!canSend}>
        {t("CHAT_SEND")}
      </button>
    </form>
  );
}
