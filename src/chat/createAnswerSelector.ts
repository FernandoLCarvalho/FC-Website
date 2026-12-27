import { createJevSelector } from "./adapters/jev/selector";
import { offlineSelector } from "./adapters/offline/selector";
import type { AnswerSelector } from "./domain/answerSelector";

type Env = Record<string, string | undefined>;

const PROVIDERS: Record<string, (env: Env) => AnswerSelector | null> = {
  jev: ({ TYPESAFE_API_KEY: apiKey }) =>
    apiKey ? createJevSelector({ apiKey }) : null,
  offline: () => offlineSelector,
};

/** Returns null when the chosen provider cannot run. */
export function createAnswerSelector(env: Env): AnswerSelector | null {
  const name =
    env.CHAT_PROVIDER?.trim() || (env.TYPESAFE_API_KEY ? "jev" : "offline");

  return PROVIDERS[name]?.(env) ?? null;
}
