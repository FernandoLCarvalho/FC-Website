import type { AnswerSelector } from "../../domain/answerSelector";
import { buildJevRequest } from "./request";
import { parseJevResponse } from "./response";

const JEV_URL = "https://api.typesafe.ai/v1/systemone";
const TIMEOUT_MS = 4_000;

export function createJevSelector({
  apiKey,
  fetch: send = fetch,
}: {
  apiKey: string;
  fetch?: typeof fetch;
}): AnswerSelector {
  return {
    async select(question) {
      const init: RequestInit = {
        method: "POST",
        headers: {
          authorization: `Bearer ${apiKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify(buildJevRequest(question)),
        cache: "no-store",
        // One deadline for both attempts.
        signal: AbortSignal.timeout(TIMEOUT_MS),
      };

      // One retry for server errors only: never for 4xx or 529 (overloaded).
      let response = await send(JEV_URL, init);
      if (response.status >= 500 && response.status !== 529) {
        response = await send(JEV_URL, init);
      }
      if (!response.ok) {
        throw new Error(`Jev request failed with status ${response.status}`);
      }

      return parseJevResponse(await response.json());
    },
  };
}
