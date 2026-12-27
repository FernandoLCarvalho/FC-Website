import { test, expect } from "./fixtures";

const PATHS = ["/en", "/resume/fernando-carvalho-resume-en.pdf"];

test.describe("security headers", () => {
  for (const path of PATHS) {
    test(`are sent on ${path}`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      const headers = response.headers();

      expect(headers).toMatchObject({
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin",
        "x-frame-options": "DENY",
        "content-security-policy": "frame-ancestors 'none'",
      });
      expect(headers).not.toHaveProperty("x-powered-by");
    });
  }
});
