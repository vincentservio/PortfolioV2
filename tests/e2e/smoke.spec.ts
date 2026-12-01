import { expect, test } from "@playwright/test";

import { getProfile } from "@/lib/content/loadContent";
import { formatContentForDisplay } from "@/lib/content/placeholders";

// Accessibility and overflow checks for every route live in app-shell.spec.ts
// and responsive.spec.ts.

test("overview page renders profile content from YAML", async ({ page }) => {
  // The page shows placeholder markers as their short descriptions.
  const profile = formatContentForDisplay(getProfile());

  await page.goto("/");
  const main = page.getByRole("main");

  await expect(main.getByRole("heading", { level: 1 })).toHaveText(profile.headline);
  await expect(main.getByText(profile.introduction)).toBeVisible();
  await expect(page.getByRole("banner").getByText(profile.name)).toBeVisible();
  await expect(page).toHaveTitle(/\S/);
});

test("unknown routes respond with the 404 page", async ({ page }) => {
  const response = await page.goto("/route-that-does-not-exist");

  expect(response?.status()).toBe(404);
});
