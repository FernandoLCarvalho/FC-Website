import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { chatContent } from "@/chat/content";
import type { Exchange } from "../conversation/store";
import styles from "./styles.module.css";

function Message({
  author,
  lang,
  children,
}: {
  author: "guide" | "visitor";
  lang?: string;
  children: ReactNode;
}) {
  const t = useTranslations();
  const speaker = t(author === "guide" ? "CHAT_TITLE" : "CHAT_INPUT");

  return (
    <p className={styles[author]}>
      <span className={styles.hidden}>{speaker}: </span>
      <span lang={lang}>{children}</span>
    </p>
  );
}

function TypingIndicator() {
  const t = useTranslations();

  return (
    <p className={styles.guide}>
      <span className={styles.dots} aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className={styles.hidden}>{t("CHAT_TYPING")}</span>
    </p>
  );
}

function Answers({ reply }: { reply: NonNullable<Exchange["reply"]> }) {
  return reply.topics.map((topic) => (
    <Message key={topic} author="guide" lang={reply.locale}>
      {chatContent[reply.locale].answers[topic]}
    </Message>
  ));
}

export default function MessageList({
  exchanges,
}: {
  exchanges: readonly Exchange[];
}) {
  const t = useTranslations();

  return (
    <div role="log" aria-label={t("CHAT_TITLE")} className={styles.log}>
      <Message author="guide">{t("CHAT_GREETING")}</Message>
      {exchanges.map(({ id, question, suggestion, reply }) => (
        <div key={id} data-exchange className={styles.exchange}>
          <Message author="visitor" lang={suggestion?.locale}>
            {question}
          </Message>
          {reply ? <Answers reply={reply} /> : <TypingIndicator />}
        </div>
      ))}
    </div>
  );
}
