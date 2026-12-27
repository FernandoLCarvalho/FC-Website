import { expect, test } from "@playwright/test";
import { createJevSelector } from "../../src/chat/adapters/jev/selector";
import { createAnswerSelector } from "../../src/chat/createAnswerSelector";
import { TOPIC_IDS } from "../../src/chat/topics";

const ANSWERS = {
  topic: {
    type: "choice",
    choice: "stack",
    confidence: 0.9,
    probabilities: { stack: 0.7, cloud: 0.3 },
  },
  fits: { type: "noul", noul: 0.98 },
  two: { type: "noul", noul: 0.12 },
};

function fakeFetch(...responses: (Response | Error)[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const send = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const next = responses[Math.min(calls.length, responses.length) - 1];
    if (next instanceof Error) throw next;
    return next.clone();
  }) as typeof fetch;

  return { calls, send };
}

const ok = (answers: unknown) => Response.json({ answers });
const ask = (send: typeof fetch) =>
  createJevSelector({ apiKey: "test-key", fetch: send }).select({ question: "Stack?" });

test("sends one pinned request with the three questions", async () => {
  const { calls, send } = fakeFetch(ok(ANSWERS));

  await expect(ask(send)).resolves.toEqual({
    topics: { stack: 0.7, cloud: 0.3 },
    fits: 0.98,
    twoSubjects: 0.12,
  });

  expect(calls).toHaveLength(1);
  const [{ url, init }] = calls;
  expect(url).toBe("https://api.typesafe.ai/v1/systemone");
  expect(init.method).toBe("POST");
  expect(init.headers).toMatchObject({ authorization: "Bearer test-key" });
  expect(init.signal).toBeInstanceOf(AbortSignal);

  const body = JSON.parse(String(init.body));
  expect(body.model).toBe("jev-1.16.0");
  expect(body.state).toEqual({
    context:
      "Visitors of Fernando Carvalho's portfolio website type questions about him. 'He' or no subject means Fernando.",
    question: "Stack?",
  });
  expect(Object.keys(body.questions)).toEqual(["topic", "fits", "two"]);
  expect(Object.keys(body.questions.topic.criteria)).toEqual([...TOPIC_IDS]);
  expect(body.questions.fits.type).toBe("noul");
  expect(body.questions.fits.instructions).toContain(
    "Could one of these topics directly answer `question`? Topics: greeting: hello, thanks, goodbye, a reaction or small talk with no question, including slang and nicknames for the reader, for example 'fala mano', 'e aí', 'salve', 'valeu', 'what's up', 'cool', 'qué onda'; about_bot: ",
  );
});

test("adds the previous question and topic only when there are any", async () => {
  const { calls, send } = fakeFetch(ok(ANSWERS));
  const selector = createJevSelector({ apiKey: "test-key", fetch: send });

  await selector.select({ question: "And the back end?" });
  await selector.select({ question: "And the back end?", previous: { question: "Stack?" } });
  await selector.select({
    question: "And the back end?",
    previous: { question: "Stack?", topic: "stack" },
  });

  const [alone, followUp, withTopic] = calls.map(({ init }) => JSON.parse(String(init.body)));
  expect(Object.keys(alone.state)).toEqual(["context", "question"]);
  expect(alone.questions.topic.instructions).toBe("Which topic does `question` ask about?");
  expect(Object.keys(followUp.state)).toEqual(["context", "previous_question", "question"]);
  expect(followUp.state.previous_question).toBe("Stack?");
  expect(followUp.questions.topic.instructions).toBe(
    "Which topic does `question` ask about? If it only makes sense as a follow-up, read it together with `previous_question`; otherwise ignore `previous_question`.",
  );
  expect(followUp.questions.fits).toEqual(alone.questions.fits);
  expect(followUp.questions.two).toEqual(alone.questions.two);

  expect(Object.keys(withTopic.state)).toEqual(["context", "previous_question", "previous_topic", "question"]);
  expect(withTopic.state.previous_topic).toBe("stack: technologies and tools in general");
  expect(withTopic.questions.topic.instructions).toBe(
    "Which topic does `question` ask about? If it only makes sense as a follow-up, read it together with `previous_question` and `previous_topic`, the topic just answered; otherwise ignore both.",
  );
});

const MALFORMED: Record<string, Response> = {
  "not JSON": new Response("<html>"),
  "no answers": Response.json({}),
  "null body": Response.json(null),
  "no topic": ok({ ...ANSWERS, topic: undefined }),
  "unknown topics only": ok({
    ...ANSWERS,
    topic: { probabilities: { nonsense: 1 } },
  }),
  "text probability": ok({
    ...ANSWERS,
    topic: { probabilities: { stack: "1" } },
  }),
  "noul out of range": ok({ ...ANSWERS, fits: { noul: 2 } }),
  "no two": ok({ ...ANSWERS, two: undefined }),
  "two out of range": ok({ ...ANSWERS, two: { noul: -1 } }),
};

for (const [name, response] of Object.entries(MALFORMED)) {
  test(`rejects a malformed response: ${name}`, async () => {
    await expect(ask(fakeFetch(response).send)).rejects.toThrow();
  });
}

test("does not retry a 4xx or an overloaded service", async () => {
  for (const status of [400, 401, 422, 429, 529]) {
    const { calls, send } = fakeFetch(new Response("", { status }));
    await expect(ask(send)).rejects.toThrow(String(status));
    expect(calls).toHaveLength(1);
  }
});

test("retries a server error once, within the same deadline", async () => {
  const recovered = fakeFetch(new Response("", { status: 503 }), ok(ANSWERS));
  await expect(ask(recovered.send)).resolves.toMatchObject({ fits: 0.98 });
  expect(recovered.calls[1].init.signal).toBe(recovered.calls[0].init.signal);

  const down = fakeFetch(new Response("", { status: 500 }));
  await expect(ask(down.send)).rejects.toThrow("500");
  expect(down.calls).toHaveLength(2);
});

test("passes network failures and timeouts on", async () => {
  const timeout = new DOMException("timed out", "TimeoutError");

  await expect(ask(fakeFetch(timeout).send)).rejects.toThrow("timed out");
});

test("the factory picks the provider from the environment", () => {
  const offline = createAnswerSelector({ CHAT_PROVIDER: "offline" });
  const jev = createAnswerSelector({ TYPESAFE_API_KEY: "test-key" });

  expect(offline).not.toBeNull();
  expect(jev).not.toBeNull();
  expect(jev).not.toBe(offline);
  expect(createAnswerSelector({ CHAT_PROVIDER: "offline", TYPESAFE_API_KEY: "k" })).toBe(offline);
  expect(createAnswerSelector({})).toBeNull();
  expect(createAnswerSelector({ CHAT_PROVIDER: "", TYPESAFE_API_KEY: "" })).toBeNull();
  expect(createAnswerSelector({ CHAT_PROVIDER: "jev" })).toBeNull();
  expect(createAnswerSelector({ CHAT_PROVIDER: "nope" })).toBeNull();
});
