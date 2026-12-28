import { test, expect } from "./fixtures";
import { COPY, LOCALES } from "./copy";
import { education, roles, workflowSteps } from "../src/constants/career";
import { references } from "../src/constants/references";
import { stackCategories } from "../src/constants/technologies";
import type { Page } from "@playwright/test";

function sectionTitled(page: Page, title: string) {
  return page.locator("main section").filter({
    has: page.getByRole("heading", { level: 2, name: title, exact: true }),
  });
}

test.describe("about", () => {
  test("renders the title and avatar", async ({ page }) => {
    await page.goto("/en/about");
    await expect(
      page.getByRole("heading", { level: 1, name: "About me" }),
    ).toBeVisible();

    const avatar = page.getByRole("img", { name: "Fernando Carvalho" });
    await expect(avatar).toBeVisible();
    await expect
      .poll(() => avatar.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  });

  for (const locale of LOCALES) {
    const copy = COPY[locale];

    test(`shows the sections in order (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}/about`);

      await expect(page.getByRole("heading", { level: 2 })).toHaveText([
        copy.EXPERIENCE_TITLE,
        copy.HOW_I_WORK_TITLE,
        copy.STACK_TITLE,
        copy.EDUCATION_TITLE,
        copy.REFERENCES_TITLE,
        copy.LOCATION_TITLE,
      ]);
      for (const key of [
        "ABOUT_INTRO_BACKGROUND",
        "ABOUT_INTRO_TODAY",
        "ABOUT_INTRO_STUDIES",
        "ABOUT_INTRO_MUSIC",
      ]) {
        await expect(page.getByText(copy[key])).toBeVisible();
      }
    });

    test(`shows the experience as a list of roles (${locale})`, async ({
      page,
    }) => {
      await page.goto(`/${locale}/about`);
      const items = sectionTitled(page, copy.EXPERIENCE_TITLE).locator(
        "ol > li",
      );

      await expect(items).toHaveCount(roles.length);
      for (const [index, role] of roles.entries()) {
        const item = items.nth(index);
        await expect(item.getByRole("heading", { level: 3 })).toHaveText(
          copy[role.titleKey],
        );
        await expect(item).toContainText(role.company);
        await expect(item).toContainText(copy[role.placeKey]);
        await expect(item.locator("time").first()).toHaveAttribute(
          "datetime",
          role.start.dateTime,
        );
        await expect(item).toContainText(
          `${copy[role.start.labelKey]} – ${copy[role.end?.labelKey ?? "EXPERIENCE_PRESENT"]}`,
        );
        await expect(item.getByRole("listitem")).toHaveText(
          role.highlightKeys.map((key) => copy[key]),
        );
      }
    });

    test(`explains the work with AI agents in four steps (${locale})`, async ({
      page,
    }) => {
      await page.goto(`/${locale}/about`);
      const section = sectionTitled(page, copy.HOW_I_WORK_TITLE);

      await expect(section.getByText(copy.HOW_I_WORK_INTRO)).toBeVisible();
      await expect(section.locator("ol > li")).toHaveText(
        workflowSteps.map(
          (step) => `${copy[step.leadKey]} ${copy[step.textKey]}`,
        ),
      );
      await expect(section.locator("ol > li > strong")).toHaveText(
        workflowSteps.map((step) => copy[step.leadKey]),
      );
    });

    test(`renders one card per stack category (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}/about`);
      const cards = sectionTitled(page, copy.STACK_TITLE).getByRole("article");

      await expect(cards).toHaveCount(stackCategories.length);
      for (const [index, category] of stackCategories.entries()) {
        const card = cards.nth(index);
        await expect(card.getByRole("heading", { level: 3 })).toHaveText(
          copy[category.titleKey],
        );
        await expect(card).toContainText(copy[category.descriptionKey]);
        await expect(card.getByRole("listitem")).toHaveText([...category.tools]);
      }
    });

    test(`lists education and languages (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}/about`);
      const section = sectionTitled(page, copy.EDUCATION_TITLE);
      const entries = section.getByRole("listitem");

      await expect(entries).toHaveCount(education.length);
      for (const [index, entry] of education.entries()) {
        await expect(entries.nth(index)).toContainText(copy[entry.courseKey]);
        await expect(entries.nth(index)).toContainText(copy[entry.schoolKey]);
        await expect(entries.nth(index)).toContainText(
          `${entry.startYear}–${entry.endYear ?? copy.EXPERIENCE_PRESENT}`,
        );
        await expect(entries.nth(index).locator("time")).toHaveText(
          entry.endYear ? [entry.startYear, entry.endYear] : [entry.startYear],
        );
      }
      await expect(section.getByText(copy.LANGUAGES_SPOKEN)).toBeVisible();
    });

    test(`lists the reference books (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}/about`);
      const section = sectionTitled(page, copy.REFERENCES_TITLE);
      const entries = section.getByRole("listitem");

      await expect(section.getByText(copy.REFERENCES_INTRO)).toBeVisible();
      await expect(entries.locator("cite")).toHaveText(
        references.map((book) => copy[book.titleKey]),
      );
      for (const [index, book] of references.entries()) {
        for (const author of book.authors) {
          await expect(entries.nth(index)).toContainText(author);
        }
      }
    });

    test(`shows Computer Science as in progress (${locale})`, async ({
      page,
    }) => {
      await page.goto(`/${locale}/about`);
      const entry = sectionTitled(page, copy.EDUCATION_TITLE)
        .getByRole("listitem")
        .first();

      await expect(entry).toContainText(copy.EDUCATION_CS_COURSE);
      await expect(entry).toContainText(`2026–${copy.EXPERIENCE_PRESENT}`);
      await expect(entry.locator("time")).toHaveText(["2026"]);
    });

    test(`shows the place and time difference as text (${locale})`, async ({
      page,
    }) => {
      await page.goto(`/${locale}/about`);
      const location = sectionTitled(page, copy.LOCATION_TITLE);

      await expect(location.getByText(copy.LOCATION_PLACE)).toBeVisible();
      await expect(
        location.getByText(copy.LOCATION_TIME_DIFFERENCE),
      ).toBeVisible();
      // The suite runs without a Maps key, so only the text is rendered.
      await expect(page.locator("iframe")).toHaveCount(0);
    });
  }
});
