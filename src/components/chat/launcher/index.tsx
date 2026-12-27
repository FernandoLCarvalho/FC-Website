import { useTranslations } from "next-intl";
import type { Ref } from "react";
import Icon from "@components/ui/icon";
import styles from "./styles.module.css";

export default function ChatLauncher({
  ref,
  expanded,
  controls,
  onClick,
}: {
  ref?: Ref<HTMLButtonElement>;
  expanded: boolean;
  controls?: string;
  onClick: () => void;
}) {
  const t = useTranslations();

  return (
    <button
      ref={ref}
      type="button"
      className={styles.launcher}
      aria-label={t("CHAT_LAUNCHER")}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-controls={expanded ? controls : undefined}
      onClick={onClick}
    >
      <Icon name="comment" size={24} />
    </button>
  );
}
