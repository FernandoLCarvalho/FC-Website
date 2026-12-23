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
    <ContentSection width="narrow" spacing="map" align="center">
      <SectionTitle as="h2" variant="section">
        {labels.title}
      </SectionTitle>
      <p className={styles.mapDescription}>{labels.place}</p>
      <p className={styles.mapDescription}>{labels.timeDifference}</p>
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
