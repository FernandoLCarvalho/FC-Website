import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const resumes = [
  { lang: "en", format: "Letter", file: "fernando-carvalho-resume-en.pdf" },
  { lang: "pt", format: "A4", file: "fernando-carvalho-curriculo-pt.pdf" },
  { lang: "es", format: "A4", file: "fernando-carvalho-curriculum-es.pdf" },
];

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const { lang, format, file } of resumes) {
    await page.goto(new URL(`../resume/resume.${lang}.html`, import.meta.url).href);
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: fromRoot(`public/resume/${file}`), format, tagged: true, printBackground: true });
    console.log(`public/resume/${file}`);
  }
} finally {
  await browser.close();
}
