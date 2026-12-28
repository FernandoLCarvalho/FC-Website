import { useFormatter, useTranslations } from "next-intl";
import { references } from "@/constants/references";
import ContentSection from "@components/ui/contentSection";
import SectionTitle from "@components/ui/sectionTitle";
import styles from "../about-view.module.css";

export default function ReferencesSection() {
  const t = useTranslations();
  const format = useFormatter();

  return (
    <ContentSection spacing="section">
      <SectionTitle as="h2" variant="section" className={styles.heading}>
        {t("REFERENCES_TITLE")}
      </SectionTitle>
      <p className={styles.text}>{t("REFERENCES_INTRO")}</p>
      <ul className={styles.references}>
        {references.map((book) => (
          <li key={book.id}>
            <cite className={styles.course}>{t(book.titleKey)}</cite>
            <span className={styles.school}>{format.list(book.authors)}</span>
          </li>
        ))}
      </ul>
    </ContentSection>
  );
}
