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
  // The input is uncontrolled: typing only renders when the button changes.
  const [hasText, setHasText] = useState(false);
  const canSend = hasText && !isPending;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const question = inputRef.current?.value.trim();
    if (!question || isPending) {
      inputRef.current?.focus();
      return;
    }
    onSubmit(question);
    inputRef.current!.form!.reset();
    setHasText(false);
  };

  return (
    <form className={styles.composer} onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        className={styles.input}
        onChange={(event) => {
          const next = Boolean(event.target.value.trim());
          if (next !== hasText) setHasText(next);
        }}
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
