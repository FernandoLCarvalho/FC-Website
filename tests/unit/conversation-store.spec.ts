import { expect, test } from "@playwright/test";
import { pt } from "../../src/chat/content/pt";
import {
  answerSuggestion,
  askQuestion,
} from "../../src/components/chat/conversation/store";

test("sends the previous question, typed or tapped, and none at first", async () => {
  const bodies: unknown[] = [];
  globalThis.fetch = async (_url, init) => {
    bodies.push(JSON.parse(String(init?.body)));
    return Response.json({ topics: ["stack"] });
  };

  await askQuestion("First?", "pt");
  await askQuestion("Second?", "pt");
  answerSuggestion("location");
  await askQuestion("Third?", "pt");

  expect(bodies).toEqual([
    { question: "First?" },
    { question: "Second?", previousQuestion: "First?" },
    { question: "Third?", previousQuestion: pt.suggestions.location },
  ]);
});
