import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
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
      // These files are viewport-independent or set their own viewport sizes,
      // so running them once, in the desktop project, is enough.
      testIgnore: [
        "static-export-server.spec.ts",
        "responsive.spec.ts",
        "application-window.spec.ts",
        "overview-dashboard.spec.ts",
        "projects.spec.ts",
        "private-evidence.spec.ts",
        "demos.spec.ts",
        "writing.spec.ts",
        "resume-contact.spec.ts",
        "layout-refinement.spec.ts",
      ],
    },
  ],
  webServer: {
    command: "pnpm serve:export",
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    env: { PORT: String(PORT) },
  },
});
