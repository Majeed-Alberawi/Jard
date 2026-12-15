import { expect, test } from "@playwright/test";

test("mobile: bottom navigation moves between pages and the table becomes cards", async ({ page }) => {
  await page.goto("/library");
  const nav = page.getByRole("navigation", { name: "التنقل السفلي" });
  await expect(nav).toBeVisible();
  await expect(page.locator("table")).toHaveCount(0); // cards on phones
  await nav.getByRole("link", { name: "الاستماع" }).click();
  await expect(page).toHaveURL(/\/listening/);
  await nav.getByRole("link", { name: "الكتب" }).click();
  await expect(page).toHaveURL(/\/books/);
});

test("mobile: no horizontal overflow on key pages", async ({ page }) => {
  for (const path of ["/", "/today", "/library", "/series", "/settings"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${path} overflows by ${overflow}px`).toBeLessThanOrEqual(1);
  }
});
