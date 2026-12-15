

import { test, expect } from "@playwright/test";

test.describe("Google Tests", { tag: "@google" }, () => {
  test("should load the Google homepage", async ({ page }) => {
    await page.goto("https://www.google.com/");
    await expect(page).toHaveTitle(/Google/);
  });
});