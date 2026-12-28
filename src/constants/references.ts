import type messages from "../../messages/en.json";

export const references = [
  {
    id: "data-intensive-applications",
    titleKey: "REFERENCE_DATA_TITLE",
    authors: ["Martin Kleppmann", "Chris Riccomini"],
  },
  {
    id: "software-architecture",
    titleKey: "REFERENCE_ARCHITECTURE_TITLE",
    authors: ["Mark Richards", "Neal Ford"],
  },
  {
    id: "terraform",
    titleKey: "REFERENCE_TERRAFORM_TITLE",
    authors: ["Yevgeniy Brikman"],
  },
  {
    id: "effective-software-engineer",
    titleKey: "REFERENCE_EFFECTIVENESS_TITLE",
    authors: ["Addy Osmani"],
  },
] as const satisfies readonly {
  id: string;
  titleKey: keyof typeof messages;
  authors: readonly string[];
}[];
