import { useLocale, useTranslations } from "next-intl";
import { useId } from "react";
import { buildContactOptions } from "@components/home/contactOptions";
import ContactLink from "@components/ui/contactLink";
import Icon from "@components/ui/icon";
import styles from "./styles.module.css";

const CHAT_CONTACTS = ["whatsapp", "envelope"] as const;

export default function ContactFooter() {
  const t = useTranslations();
  const labelId = useId();
  const options = buildContactOptions(t, useLocale());
  // WhatsApp is missing when no number is configured.
  const contacts = CHAT_CONTACTS.flatMap((icon) =>
    options.filter((option) => option.icon === icon),
  );

  return (
    <div role="group" aria-labelledby={labelId} className={styles.footer}>
      <p id={labelId} className={styles.label}>
        {t("CHAT_TALK")}
      </p>
      <div className={styles.links}>
        {contacts.map(({ icon, href, label, onClick }) => (
          <ContactLink
            key={icon}
            href={href}
            className={styles.link}
            onClick={onClick}
            startIcon={<Icon name={icon} />}
          >
            {label}
          </ContactLink>
        ))}
      </div>
    </div>
  );
}
