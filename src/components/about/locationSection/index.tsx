import ContentSection from "@components/ui/contentSection";
import SectionTitle from "@components/ui/sectionTitle";
import styles from "../about-view.module.css";

export interface LocationSectionProps {
  mapUrl: string | null;
  labels: {
    title: string;
    place: string;
    timeDifference: string;
    mapTitle: string;
  };
}

export default function LocationSection({
  mapUrl,
  labels,
}: LocationSectionProps) {
  return (
    <ContentSection spacing="section">
      <SectionTitle as="h2" variant="section" className={styles.heading}>
        {labels.title}
      </SectionTitle>
      <p className={styles.text}>{labels.place}</p>
      <p className={styles.text}>{labels.timeDifference}</p>
      {mapUrl && (
        <iframe
          src={mapUrl}
          className={styles.map}
          title={labels.mapTitle}
          allowFullScreen
          loading="lazy"
        />
      )}
    </ContentSection>
  );
}
