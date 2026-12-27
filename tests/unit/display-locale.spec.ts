import { expect, test } from "@playwright/test";
import { displayLocale } from "../../src/components/chat/conversation/displayLocale";

test("keeps the question's language on the page it was asked on", () => {
  expect(displayLocale("en", "pt", "en")).toBe("pt");
  expect(displayLocale("en", "en", "en")).toBe("en");
});

test("follows the page once its language changes", () => {
  expect(displayLocale("en", "pt", "es")).toBe("es");
  expect(displayLocale("en", "en", "pt")).toBe("pt");
  expect(displayLocale("en", "es", "pt")).toBe("pt");
});
