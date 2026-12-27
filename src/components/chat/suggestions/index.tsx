import { useLocale } from "next-intl";
import { chatContent } from "@/chat/content";
import { SUGGESTED_TOPIC_IDS, type SuggestedTopicId } from "@/chat/topics";
import styles from "./styles.module.css";

export default function Suggestions({
  used,
  onSelect,
}: {
  used: ReadonlySet<SuggestedTopicId | undefined>;
  onSelect: (topic: SuggestedTopicId) => void;
}) {
  const { suggestions } = chatContent[useLocale()];
  const remaining = SUGGESTED_TOPIC_IDS.filter((topic) => !used.has(topic));
  if (!remaining.length) return null;

  return (
    <ul className={styles.suggestions}>
      {remaining.map((topic) => (
        <li key={topic}>
          <button
            type="button"
            className={styles.chip}
            onClick={() => onSelect(topic)}
          >
            {suggestions[topic]}
          </button>
        </li>
      ))}
    </ul>
  );
}
