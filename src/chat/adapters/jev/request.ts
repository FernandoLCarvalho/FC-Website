import type { Query } from "../../domain/answerSelector";
import { TOPIC_CRITERIA } from "../../topicCriteria";

export const JEV_MODEL = "jev-1.16.0";

// The wording below was measured against the real model. Re-evaluate any change.
const CONTEXT =
  "Visitors of Fernando Carvalho's portfolio website type questions about him. 'He' or no subject means Fernando.";

const TOPIC_LIST = Object.entries(TOPIC_CRITERIA)
  .map(([id, covers]) => `${id}: ${covers}`)
  .join("; ");

const FOLLOW_UP =
  " If it only makes sense as a follow-up, read it together with `previous_question`; otherwise ignore `previous_question`.";

export function buildJevRequest({ question, previousQuestion }: Query) {
  return {
    model: JEV_MODEL,
    state: {
      context: CONTEXT,
      ...(previousQuestion && { previous_question: previousQuestion }),
      question,
    },
    questions: {
      topic: {
        type: "choice",
        instructions: `Which topic does \`question\` ask about?${previousQuestion ? FOLLOW_UP : ""}`,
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
    },
  };
}
