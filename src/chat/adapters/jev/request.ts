import { TOPIC_CRITERIA } from "../../topicCriteria";

export const JEV_MODEL = "jev-1.16.0";

// The wording below was measured against the real model. Re-evaluate any change.
const CONTEXT =
  "Visitors of Fernando Carvalho's portfolio website type questions about him. 'He' or no subject means Fernando.";

const TOPIC_LIST = Object.entries(TOPIC_CRITERIA)
  .map(([id, covers]) => `${id}: ${covers}`)
  .join("; ");

export function buildJevRequest(question: string) {
  return {
    model: JEV_MODEL,
    state: { context: CONTEXT, question },
    questions: {
      topic: {
        type: "choice",
        instructions: "Which topic does `question` ask about?",
        criteria: TOPIC_CRITERIA,
      },
      fits: {
        type: "noul",
        instructions: `Could one of these topics directly answer \`question\`? Topics: ${TOPIC_LIST}`,
      },
      two: {
        type: "noul",
        instructions:
          "Does `question` ask about two clearly different subjects, so that it needs two separate answers? One subject described with several words, or a list of related tools, is one subject.",
      },
      language: {
        type: "choice",
        instructions: "Which language is `question` written in?",
        criteria: {
          en: "English",
          pt: "Portuguese",
          es: "Spanish",
          other: "Another language, or impossible to tell",
        },
      },
    },
  };
}
