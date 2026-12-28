import { buildCurrentLocationMapUrl } from "./locationMap";
import LocationSection from "./locationSection";
import ReferencesSection from "./referencesSection";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { education, roles, workflowSteps } from "@/constants/career";
import { stackCategories } from "@/constants/technologies";
import PageContainer from "@components/ui/pageContainer";
import ContentSection from "@components/ui/contentSection";
import SectionTitle from "@components/ui/sectionTitle";
import Card from "@components/ui/card";
import CardGrid from "@components/ui/cardGrid";
import ChipList from "@components/ui/chipList";
import Eyebrow from "@components/ui/eyebrow";
import styles from "./about-view.module.css";

export default async function AboutView() {
  const t = await getTranslations();
  const mapsApiKey = process.env.NEXT_PUBLIC_API_KEY;
  const currentLocationMapUrl = mapsApiKey
    ? buildCurrentLocationMapUrl(mapsApiKey)
    : null;

  return (
    <PageContainer>
      <ContentSection>
        <SectionTitle as="h1" variant="page">
          {t("ABOUT")}
        </SectionTitle>

        <div className={styles.profileIntro}>
          <Image
            src="/me.webp"
            alt="Fernando Carvalho"
            width={180}
            height={270}
            className={styles.avatar}
            priority
          />

          <div className={styles.profileCopy}>
            <Eyebrow variant="profile" className={styles.eyebrow}>
              {t("HOME_ROLE")}
            </Eyebrow>
            <p className={styles.description}>{t("ABOUT_INTRO_BACKGROUND")}</p>
            <p className={styles.description}>{t("ABOUT_INTRO_TODAY")}</p>
            <p className={styles.description}>{t("ABOUT_INTRO_STUDIES")}</p>
            <p className={styles.description}>{t("ABOUT_INTRO_MUSIC")}</p>
          </div>
        </div>
      </ContentSection>

      <ContentSection spacing="section">
        <SectionTitle as="h2" variant="section" className={styles.heading}>
          {t("EXPERIENCE_TITLE")}
        </SectionTitle>
        <ol className={styles.roles}>
          {roles.map((role) => (
            <li key={role.id}>
              <Card className={styles.role}>
                <div>
                  <SectionTitle as="h3" variant="card">
                    {t(role.titleKey)}
                  </SectionTitle>
                  <p className={styles.company}>{role.company}</p>
                  <p className={styles.roleMeta}>
                    <time dateTime={role.start.dateTime}>
                      {t(role.start.labelKey)}
                    </time>
                    {" – "}
                    {role.end ? (
                      <time dateTime={role.end.dateTime}>
                        {t(role.end.labelKey)}
                      </time>
                    ) : (
                      t("EXPERIENCE_PRESENT")
                    )}
                  </p>
                  <p className={styles.roleMeta}>{t(role.placeKey)}</p>
                </div>
                <ul className={styles.highlights}>
                  {role.highlightKeys.map((key) => (
                    <li key={key}>{t(key)}</li>
                  ))}
                </ul>
              </Card>
            </li>
          ))}
        </ol>
      </ContentSection>

      <ContentSection spacing="section">
        <SectionTitle as="h2" variant="section" className={styles.heading}>
          {t("HOW_I_WORK_TITLE")}
        </SectionTitle>
        <p className={styles.text}>{t("HOW_I_WORK_INTRO")}</p>
        <ol className={styles.steps}>
          {workflowSteps.map((step) => (
            <li key={step.leadKey}>
              <strong className={styles.lead}>{t(step.leadKey)}</strong>{" "}
              {t(step.textKey)}
            </li>
          ))}
        </ol>
      </ContentSection>

      <ContentSection spacing="section">
        <SectionTitle as="h2" variant="section" className={styles.heading}>
          {t("STACK_TITLE")}
        </SectionTitle>
        <CardGrid>
          {stackCategories.map((category) => (
            <Card key={category.id}>
              <SectionTitle as="h3" variant="card">
                {t(category.titleKey)}
              </SectionTitle>
              <p className={styles.techDescription}>
                {t(category.descriptionKey)}
              </p>
              <ChipList items={category.tools} />
            </Card>
          ))}
        </CardGrid>
      </ContentSection>

      <ContentSection spacing="section">
        <SectionTitle as="h2" variant="section" className={styles.heading}>
          {t("EDUCATION_TITLE")}
        </SectionTitle>
        <ul className={styles.education}>
          {education.map((entry) => (
            <li key={entry.id}>
              <div>
                <strong className={styles.course}>{t(entry.courseKey)}</strong>
                <span className={styles.school}>{t(entry.schoolKey)}</span>
              </div>
              <span className={styles.years}>
                <time dateTime={entry.startYear}>{entry.startYear}</time>–
                {entry.endYear ? (
                  <time dateTime={entry.endYear}>{entry.endYear}</time>
                ) : (
                  t("EXPERIENCE_PRESENT")
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.text}>{t("LANGUAGES_SPOKEN")}</p>
      </ContentSection>

      <ReferencesSection />

      <LocationSection
        mapUrl={currentLocationMapUrl}
        labels={{
          title: t("LOCATION_TITLE"),
          place: t("LOCATION_PLACE"),
          timeDifference: t("LOCATION_TIME_DIFFERENCE"),
          mapTitle: t("LOCATION_MAP_TITLE"),
        }}
      />
    </PageContainer>
  );
}
