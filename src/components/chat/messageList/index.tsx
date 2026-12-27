import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { chatContent } from "@/chat/content";
import { isRepeatedReply } from "../conversation/isRepeatedReply";
import type { Exchange } from "../conversation/store";
import styles from "./styles.module.css";

function Message({
  author,
  children,
}: {
  author: "guide" | "visitor";
  children: ReactNode;
}) {
  const t = useTranslations();
  const speaker = t(author === "guide" ? "CHAT_TITLE" : "CHAT_INPUT");

  return (
    <p className={styles[author]}>
      <span className={styles.hidden}>{speaker}: </span>
      <span>{children}</span>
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

function ExchangeMessages({
  exchange,
  previous,
}: {
  exchange: Exchange;
  previous?: Exchange;
}) {
  const { suggestions, answers, repeated } = chatContent[useLocale()];
  const { question, suggestion, reply } = exchange;

  return (
    <div data-exchange className={styles.exchange}>
      <Message author="visitor">
        {suggestion ? suggestions[suggestion] : question}
      </Message>
      {!reply ? (
        <TypingIndicator />
      ) : isRepeatedReply(exchange, previous) ? (
        <Message author="guide">{repeated}</Message>
      ) : (
        reply.topics.map((topic) => (
          <Message key={topic} author="guide">
            {answers[topic]}
          </Message>
        ))
      )}
    </div>
  );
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
      {exchanges.map((exchange, index) => (
        <ExchangeMessages
          key={exchange.id}
          exchange={exchange}
          previous={exchanges[index - 1]}
        />
      ))}
    </div>
  );
}
