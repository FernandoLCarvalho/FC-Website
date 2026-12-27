import { expect, test } from "@playwright/test";
import { pt } from "../../src/chat/content/pt";
import {
  answerSuggestion,
  askQuestion,
} from "../../src/components/chat/conversation/store";

test("sends the previous question and topic, when there are any", async () => {
  const replies = ["unknown", "unavailable", "stack", "stack"];
  const bodies: unknown[] = [];
  globalThis.fetch = async (_url, init) => {
    bodies.push(JSON.parse(String(init?.body)));
    return Response.json({ topics: [replies[bodies.length - 1]] });
  };

  await askQuestion("First?", "pt");
  await askQuestion("Second?", "pt");
  await askQuestion("Third?", "pt");
  await askQuestion("Fourth?", "pt");
  answerSuggestion("location");
  await askQuestion("Fifth?", "pt");

  expect(bodies).toEqual([
    { question: "First?" },
    { question: "Second?", previousQuestion: "First?" },
    { question: "Third?", previousQuestion: "Second?" },
    { question: "Fourth?", previousQuestion: "Third?", previousTopic: "stack" },
    {
      question: "Fifth?",
      previousQuestion: pt.suggestions.location,
      previousTopic: "location",
    },
  ]);
});
