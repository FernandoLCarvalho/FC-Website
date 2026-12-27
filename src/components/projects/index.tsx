import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { NUTRIBUILDER, prototypes, WEBSITE } from "@/constants/projects";
import PageContainer from "@components/ui/pageContainer";
import ContentSection from "@components/ui/contentSection";
import SectionTitle from "@components/ui/sectionTitle";
import Card from "@components/ui/card";
import CardGrid from "@components/ui/cardGrid";
import ChipList from "@components/ui/chipList";
import ExternalLink from "@components/ui/externalLink";
import styles from "./styles.module.css";

export default async function ProjectsView() {
  const t = await getTranslations();
  const nutribuilder = NUTRIBUILDER.localized[await getLocale()];

  return (
    <PageContainer>
      <ContentSection align="center">
        <SectionTitle as="h1" variant="page">
          {t("PROJECTS")}
        </SectionTitle>
        <div className={styles.content}>
          <SectionTitle as="h2" variant="section">
            {t("PROJECTS_SECTION_TITLE")}
          </SectionTitle>
          <p className={styles.intro}>{t("PROJECTS_DESCRIPTION")}</p>

          <Card
            className={styles.featured}
            aria-labelledby="nutribuilder-title"
          >
            <Image
              src={nutribuilder.image}
              alt={t("PROJECT_NUTRIBUILDER_IMAGE_ALT")}
              width={1200}
              height={750}
              sizes="(max-width: 899px) calc(100vw - 80px), 500px"
              className={styles.image}
              priority
            />
            <div className={styles.featuredBody}>
              <SectionTitle as="h3" variant="card" id="nutribuilder-title">
                <Image
                  src={NUTRIBUILDER.icon}
                  alt=""
                  width={32}
                  height={32}
                  className={styles.icon}
                />
                {NUTRIBUILDER.name}
              </SectionTitle>
              <p className={styles.description}>
                {t("PROJECT_NUTRIBUILDER_DESCRIPTION")}
              </p>
              <p className={styles.status}>
                {t("PROJECT_NUTRIBUILDER_LAUNCHED")}{" "}
                <time dateTime={NUTRIBUILDER.launchDate}>
                  {t("PROJECT_NUTRIBUILDER_LAUNCH_DATE")}
                </time>
              </p>
              <ChipList items={NUTRIBUILDER.tools} />
              <ExternalLink
                href={nutribuilder.url}
                appearance="action"
                className={styles.link}
              >
                {t("PROJECT_NUTRIBUILDER_VISIT")}
              </ExternalLink>
            </div>
          </Card>

          <CardGrid className={styles.others}>
            {prototypes.map((project) => (
              <Card key={project.id} aria-labelledby={`${project.id}-title`}>
                <SectionTitle
                  as="h3"
                  variant="card"
                  id={`${project.id}-title`}
                >
                  {project.name}
                </SectionTitle>
                <p className={styles.description}>
                  {t(project.descriptionKey)}
                </p>
                <p className={styles.status}>{t(project.statusKey)}</p>
                <ChipList items={project.tools} />
              </Card>
            ))}
            <Card aria-labelledby="website-title">
              <SectionTitle as="h3" variant="card" id="website-title">
                {t("PROJECT_WEBSITE_NAME")}
              </SectionTitle>
              <p className={styles.description}>
                {t("PROJECT_WEBSITE_DESCRIPTION")}
              </p>
              <ExternalLink
                href={WEBSITE.repositoryUrl}
                appearance="action"
                className={styles.link}
              >
                {t("PROJECT_WEBSITE_LINK")}
              </ExternalLink>
              <ChipList items={WEBSITE.tools} />
            </Card>
          </CardGrid>
        </div>
      </ContentSection>
    </PageContainer>
  );
}
