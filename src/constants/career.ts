import type messages from "../../messages/en.json";

type MessageKey = keyof typeof messages;

interface MonthLabel {
  dateTime: string;
  labelKey: MessageKey;
}

export interface Role {
  id: string;
  company: string;
  titleKey: MessageKey;
  start: MonthLabel;
  /** Null while the role is current. */
  end: MonthLabel | null;
  placeKey: MessageKey;
  highlightKeys: readonly MessageKey[];
}

export const roles = [
  {
    id: "volpie",
    company: "Volpie",
    titleKey: "EXPERIENCE_VOLPIE_ROLE",
    start: { dateTime: "2024-12", labelKey: "EXPERIENCE_VOLPIE_START" },
    end: null,
    placeKey: "EXPERIENCE_VOLPIE_PLACE",
    highlightKeys: [
      "EXPERIENCE_VOLPIE_END_TO_END",
      "EXPERIENCE_VOLPIE_FRONT_END",
      "EXPERIENCE_VOLPIE_BACK_END",
      "EXPERIENCE_VOLPIE_TESTS",
      "EXPERIENCE_VOLPIE_DECISIONS",
      "EXPERIENCE_VOLPIE_PRODUCT",
      "EXPERIENCE_VOLPIE_AI",
    ],
  },
  {
    id: "f3s",
    company: "F3S Software",
    titleKey: "EXPERIENCE_F3S_ROLE",
    start: { dateTime: "2022-11", labelKey: "EXPERIENCE_F3S_START" },
    end: { dateTime: "2024-12", labelKey: "EXPERIENCE_F3S_END" },
    placeKey: "EXPERIENCE_F3S_PLACE",
    highlightKeys: [
      "EXPERIENCE_F3S_INTERFACES",
      "EXPERIENCE_F3S_SERVICES",
      "EXPERIENCE_F3S_INTEGRATIONS",
    ],
  },
] as const satisfies readonly Role[];

export const workflowSteps = [
  { leadKey: "HOW_I_WORK_BRIEF_LEAD", textKey: "HOW_I_WORK_BRIEF_TEXT" },
  { leadKey: "HOW_I_WORK_REVIEW_LEAD", textKey: "HOW_I_WORK_REVIEW_TEXT" },
  { leadKey: "HOW_I_WORK_PROOF_LEAD", textKey: "HOW_I_WORK_PROOF_TEXT" },
  { leadKey: "HOW_I_WORK_TOOLS_LEAD", textKey: "HOW_I_WORK_TOOLS_TEXT" },
] as const satisfies readonly { leadKey: MessageKey; textKey: MessageKey }[];

export const education = [
  {
    id: "computer-science",
    courseKey: "EDUCATION_CS_COURSE",
    schoolKey: "EDUCATION_CS_SCHOOL",
    startYear: "2026",
    endYear: null,
  },
  {
    id: "mba",
    courseKey: "EDUCATION_MBA_COURSE",
    schoolKey: "EDUCATION_MBA_SCHOOL",
    startYear: "2023",
    endYear: "2025",
  },
  {
    id: "music-production",
    courseKey: "EDUCATION_MUSIC_COURSE",
    schoolKey: "EDUCATION_MUSIC_SCHOOL",
    startYear: "2018",
    endYear: "2019",
  },
  {
    id: "communication-networks",
    courseKey: "EDUCATION_NETWORKS_COURSE",
    schoolKey: "EDUCATION_NETWORKS_SCHOOL",
    startYear: "2013",
    endYear: "2017",
  },
] as const satisfies readonly {
  id: string;
  courseKey: MessageKey;
  schoolKey: MessageKey;
  startYear: string;
  /** Null while the course is in progress. */
  endYear: string | null;
}[];
