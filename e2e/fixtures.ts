import { test as base, expect } from "@playwright/test";
import { POSTHOG_HOST } from "./posthog";

const STAR_MODEL_URL = "**/glb/*.glb";

// Valid but empty glTF: the 3D scene still mounts, without drawing 15k stars every frame.
const EMPTY_GLTF = JSON.stringify({
  asset: { version: "2.0" },
  scene: 0,
  scenes: [{ nodes: [] }],
});

type Fixtures = {
  consoleErrors: string[];
};

type Options = {
  /**
   * Replace the star cluster model with an empty glTF (default). The real scene starves the
   * main thread under headless software GL, which makes clicks and screenshots flaky.
   * Set to false with `test.use` when the real model must load.
   */
  stubStarModel: boolean;
};

export const test = base.extend<Fixtures & Options>({
  stubStarModel: [true, { option: true }],

  page: async ({ page, stubStarModel }, runFixture) => {
    await page.route(`${POSTHOG_HOST}/**`, (route) =>
      route.fulfill({ contentType: "application/json", body: "{}" }),
    );
    // A reused server (E2E_REUSE_SERVER) may be measuring for real.
    await page.context().route("**://*.posthog.com/**", (route) => route.abort());

    if (stubStarModel) {
      await page.route(STAR_MODEL_URL, (route) =>
        route.fulfill({ contentType: "model/gltf+json", body: EMPTY_GLTF }),
      );
    }

    await runFixture(page);
  },

  consoleErrors: async ({ page }, runFixture) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await runFixture(errors);
  },
});

export { expect };
