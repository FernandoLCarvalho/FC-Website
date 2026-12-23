import { test, expect } from "./fixtures";
import { professionalCompetencies } from "../src/constants/technologies";

test.describe("about", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/en/about");
  });

  test("renders the title and avatar", async ({ page }) => {
    await expect(
      page.getByRole("heading", { level: 1, name: "About me" }),
    ).toBeVisible();

    const avatar = page.getByRole("img", { name: "Fernando Carvalho" });
    await expect(avatar).toBeVisible();
    await expect
      .poll(() => avatar.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  });

  test("renders one card per competency from the constants", async ({
    page,
  }) => {
    const cards = page.getByRole("article");
    await expect(cards).toHaveCount(professionalCompetencies.length);

    for (const competency of professionalCompetencies) {
      const card = cards.filter({
        has: page.getByRole("list").filter({ hasText: competency.tools[0] }),
      });
      await expect(card).toHaveCount(1);
      for (const tool of competency.tools) {
        await expect(card.getByRole("listitem").filter({ hasText: tool }).first()).toBeVisible();
      }
    }
  });
});

test.describe("about location", () => {
  for (const [locale, title, place, timeDifference] of [
    ["en", "Location", "Goiânia, Brazil (UTC-3)", "1 to 2 hours ahead of New York, depending on the time of year."],
    ["pt", "Localização", "Goiânia, Brasil (UTC-3)", "1 a 2 horas à frente de Nova York, dependendo da época do ano."],
    ["es", "Ubicación", "Goiânia, Brasil (UTC-3)", "1 a 2 horas por delante de Nueva York, según la época del año."],
  ] as const) {
    test(`shows the place and time difference as text (${locale})`, async ({
      page,
    }) => {
      await page.goto(`/${locale}/about`);
      const location = page.locator("section").filter({
        has: page.getByRole("heading", { level: 2, name: title }),
      });

      await expect(location.getByText(place)).toBeVisible();
      await expect(location.getByText(timeDifference)).toBeVisible();
      // The suite runs without a Maps key, so only the text is rendered.
      await expect(page.locator("iframe")).toHaveCount(0);
      await expect(location).not.toContainText(/API|key|chave|clave/i);
    });
  }
});
