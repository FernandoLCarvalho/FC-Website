import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { chatContent } from "@/chat/content";
import { displayLocale } from "../conversation/displayLocale";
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

function ExchangeMessages({
  exchange: { question, locale: askedOn, suggestion, reply },
}: {
  exchange: Exchange;
}) {
  const pageLocale = useLocale();
  const answerLocale = reply && displayLocale(askedOn, reply.locale, pageLocale);

  return (
    <div data-exchange className={styles.exchange}>
      {/* Suggestions are our texts and get translated; typed questions do not. */}
      {suggestion ? (
        <Message author="visitor" lang={pageLocale}>
          {chatContent[pageLocale].suggestions[suggestion]}
        </Message>
      ) : (
        <Message author="visitor" lang={reply?.locale ?? askedOn}>
          {question}
        </Message>
      )}
      {answerLocale ? (
        reply.topics.map((topic) => (
          <Message key={topic} author="guide" lang={answerLocale}>
            {chatContent[answerLocale].answers[topic]}
          </Message>
        ))
      ) : (
        <TypingIndicator />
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
      {exchanges.map((exchange) => (
        <ExchangeMessages key={exchange.id} exchange={exchange} />
      ))}
    </div>
  );
}
