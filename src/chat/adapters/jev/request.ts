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
const FOLLOW_UP_WITH_TOPIC =
  " If it only makes sense as a follow-up, read it together with `previous_question` and `previous_topic`, the topic just answered; otherwise ignore both.";

function followUpInstruction(previous: Query["previous"]) {
  if (!previous) return "";

  return previous.topic ? FOLLOW_UP_WITH_TOPIC : FOLLOW_UP;
}

export function buildJevRequest({ question, previous }: Query) {
  return {
    model: JEV_MODEL,
    state: {
      context: CONTEXT,
      ...(previous && { previous_question: previous.question }),
      ...(previous?.topic && {
        previous_topic: `${previous.topic}: ${TOPIC_CRITERIA[previous.topic]}`,
      }),
      question,
    },
    questions: {
      topic: {
        type: "choice",
        instructions: `Which topic does \`question\` ask about?${followUpInstruction(previous)}`,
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
