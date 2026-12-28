import { test, expect } from "./fixtures";
import { HomePage } from "./pages/home-page";
import { COPY } from "./copy";

const CONTACT_COPY = [
  {
    locale: "en",
    resumeLanguage: "en",
    resume: "/resume/fernando-carvalho-resume-en.pdf",
    labels: ["Resume", "LinkedIn", "GitHub", "Email", "WhatsApp"],
    message: "Hi Fernando, I found your website and would like to talk.",
    subject: "Hello from your website",
  },
  {
    locale: "pt",
    resumeLanguage: "pt",
    resume: "/resume/fernando-carvalho-curriculo-pt.pdf",
    labels: ["Currículo", "LinkedIn", "GitHub", "Email", "WhatsApp"],
    message: "Olá Fernando, encontrei seu site e gostaria de conversar.",
    subject: "Contato pelo seu site",
  },
  {
    locale: "es",
    resumeLanguage: "es",
    resume: "/resume/fernando-carvalho-curriculum-es.pdf",
    labels: ["Currículum", "LinkedIn", "GitHub", "Email", "WhatsApp"],
    message: "Hola Fernando, encontré tu sitio web y me gustaría conversar.",
    subject: "Contacto desde tu sitio web",
  },
] as const;

test.describe("home", () => {
  test("renders name, role and intro copy", async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(home.heading).toHaveAccessibleName("Fernando Carvalho");
    for (const key of ["HOME_ROLE", "HOME_PITCH", "HOME_SECOND_LINE"]) {
      await expect(page.getByText(COPY.en[key], { exact: true })).toBeVisible();
    }
  });

  test("mounts the 3D canvas", async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();

    await expect(home.canvas).toBeVisible();
    const box = await home.canvas.boundingBox();
    expect(box?.width).toBeGreaterThan(0);
    expect(box?.height).toBeGreaterThan(0);
  });

  test.describe("real star model", () => {
    test.use({ stubStarModel: false });

    test("the 3D model asset loads", async ({ page }) => {
      const home = new HomePage(page);
      const modelResponse = page.waitForResponse(/\/glb\/.*\.glb/);
      await home.goto();

      expect((await modelResponse).status()).toBe(200);
      await expect(home.canvas).toBeVisible();
    });
  });

  for (const { locale, resume, resumeLanguage, labels, message, subject } of CONTACT_COPY) {
    test(`contact actions are real links in order (${locale})`, async ({
      page,
    }) => {
      const home = new HomePage(page);
      await home.goto(locale);

      await expect(home.contactLinks).toHaveText(labels);
      await expect(home.contactLinks.first()).toHaveAttribute("hreflang", resumeLanguage);
      const hrefs = [
        resume,
        "https://www.linkedin.com/in/fernandolcarvalho/",
        "https://github.com/FernandoLCarvalho",
        `mailto:nando_carvalhoo@hotmail.com?subject=${encodeURIComponent(subject)}`,
        `https://wa.me/5562999999999?text=${encodeURIComponent(message)}`,
      ];
      for (const [index, href] of hrefs.entries()) {
        const link = home.contactLinks.nth(index);
        await expect(link).toHaveAttribute("href", href);
        if (href.startsWith("https://")) {
          await expect(link).toHaveAttribute("target", "_blank");
          await expect(link).toHaveAttribute("rel", "noopener noreferrer");
        } else {
          await expect(link).not.toHaveAttribute("target");
        }
      }
    });
  }

  for (const { locale, resume } of CONTACT_COPY) {
    test(`the resume link serves a PDF (${locale})`, async ({ page }) => {
      const home = new HomePage(page);
      await home.goto(locale);
      const href = await home.contactLinks.first().getAttribute("href");

      expect(href).toBe(resume);
      const response = await page.request.get(href!);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toBe("application/pdf");
    });
  }

  for (const path of ["/", "/en", "/pt", "/es"]) {
    test(`server HTML is readable and clickable without an intro on ${path}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      // Keep the server HTML, but prevent React from hydrating.
      await page.route("**/_next/**/*.js*", (route) => route.abort());
      await page.goto(path);
      const home = new HomePage(page);

      await expect(page.locator("[data-intro-overlay]")).toHaveCount(0);
      await expect(home.heading).toBeVisible();
      await expect(home.contactLinks).toHaveCount(5);
      for (const link of await home.contactLinks.all()) {
        // A trial click fails when something else covers the link.
        await link.click({ trial: true });
      }
    });
  }

  test("the 3D scene loads behind the text without moving it", async ({
    page,
  }) => {
    let releaseModel = () => {};
    const modelHeld = new Promise<void>((resolve) => {
      releaseModel = resolve;
    });
    await page.route("**/glb/*.glb", async (route) => {
      await modelHeld;
      await route.fallback();
    });
    const home = new HomePage(page);
    const modelResponse = page.waitForResponse(/\/glb\/.*\.glb/);
    await page.goto("/en", { waitUntil: "domcontentloaded" });
    await expect(home.canvas).toBeAttached();
    await page.evaluate(() => document.fonts.ready);
    const boxes = () =>
      Promise.all([
        home.heading.boundingBox(),
        home.contactLink("Resume").boundingBox(),
      ]);
    const before = await boxes();

    releaseModel();
    await modelResponse;
    await expect(home.canvas.locator("..").getByText(/%$/)).toHaveCount(0);

    expect(await boxes()).toEqual(before);
  });
});
