import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

// Files that are viewport-independent or set their own viewport sizes: running
// them once, in a desktop project, is enough.
const DESKTOP_ONLY_FILES = [
  "static-export-server.spec.ts",
  "responsive.spec.ts",
  "application-window.spec.ts",
  "overview-dashboard.spec.ts",
  "projects.spec.ts",
  "private-evidence.spec.ts",
  "demos.spec.ts",
  "writing.spec.ts",
  "resume-contact.spec.ts",
  "practice-topics.spec.ts",
  "layout-refinement.spec.ts",
];
const isCI = Boolean(process.env.CI);

// Browser tests run against the static export, so `pnpm build` must run first.
export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      testIgnore: DESKTOP_ONLY_FILES,
    },
    // Cross-browser projects (REVAMP_05), run with `pnpm test:e2e:browsers` after
    // `pnpm exec playwright install firefox webkit`. `pnpm check` and CI run the
    // two Chromium projects above. WebKit is Playwright's build of the engine
    // behind Safari, not Safari itself.
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    {
      name: "mobile-webkit",
      use: { ...devices["iPhone 15"] },
      testIgnore: DESKTOP_ONLY_FILES,
    },
  ],
  webServer: {
    command: "pnpm serve:export",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    env: { PORT: String(PORT) },
  },
});
