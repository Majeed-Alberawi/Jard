import { expect, test } from "@playwright/test";

// Videos are real inventory rows (seeded). YouTube itself is never asserted: the sandbox may be offline.

test.describe("library", () => {
  test("lists videos, searches with FTS and filters by track", async ({ page }) => {
    await page.goto("/library");
    await expect(page.getByText(/\d+ فيديو/).first()).toBeVisible();
    await page.getByRole("searchbox", { name: "بحث نصي" }).fill("الحديث");
    await expect(page.getByText(/دورة علم الحديث/).first()).toBeVisible();
    await expect(page).toHaveURL(/q=/);

    await page.getByRole("button", { name: /تصفية/ }).click();
    await page.getByLabel("المسار").selectOption({ label: "تركيز" });
    await expect(page).toHaveURL(/track=1/);
  });

  test("sorts a column and saves a named view", async ({ page }) => {
    await page.goto("/library?track=1");
    await page.getByRole("button", { name: "المدة" }).click();
    await expect(page.locator("th[aria-sort]")).toHaveCount(1);

    await page.getByRole("button", { name: "حفظ العرض الحالي" }).click();
    await page.getByLabel("اسم العرض المحفوظ").fill("تركيز فقط");
    await page.getByLabel("حفظ العرض").click();
    await expect(page.getByRole("button", { name: "تركيز فقط", exact: true })).toBeVisible();

    await page.goto("/library");
    await page.getByRole("button", { name: "تركيز فقط", exact: true }).click();
    await expect(page).toHaveURL(/track=1/);
    await page.getByRole("button", { name: "حذف العرض تركيز فقط" }).click();
    await expect(page.getByRole("button", { name: "تركيز فقط", exact: true })).toHaveCount(0);
  });
});

test.describe("video study flow", () => {
  test("status, importance, driving idea and a timestamped note persist", async ({ page }) => {
    await page.goto("/library?track=1");
    await page.locator("table tbody tr a").first().click();
    await expect(page).toHaveURL(/\/video\/\d+/);

    // Wait for each save to reach the server before reloading (first hit compiles the route in dev).
    const saved = () => page.waitForResponse((r) => r.url().includes("/state") && r.request().method() === "PATCH" && r.ok());
    let w = saved();
    await page.getByRole("radio", { name: "منتهٍ" }).click();
    await w;
    w = saved();
    await page.getByRole("radio", { name: "4 من ٥" }).click();
    await w;
    w = saved();
    await page.getByLabel("الفكرة المحركة").fill("الفكرة المحركة للاختبار");
    await page.getByLabel("الفكرة المحركة").blur();
    await w;

    const noted = page.waitForResponse((r) => r.url().includes("/notes") && r.request().method() === "POST" && r.ok());
    await page.getByLabel("ملاحظة جديدة").fill("انظر 12:45 للتفصيل");
    await page.getByRole("button", { name: "حفظ" }).click();
    await noted;
    await expect(page.getByRole("button", { name: "اذهب إلى 12:45" })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("radio", { name: "منتهٍ" })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByRole("radio", { name: "4 من ٥" })).toHaveAttribute("aria-checked", "true");
    await expect(page.getByLabel("الفكرة المحركة")).toHaveValue("الفكرة المحركة للاختبار");
    await expect(page.getByText("انظر")).toBeVisible();
  });

  test("marking needs-repeat queues a review that can be answered", async ({ page, request }) => {
    await page.goto("/library?track=1");
    await page.locator("table tbody tr a").nth(1).click();
    const saved = () => page.waitForResponse((r) => r.url().includes("/state") && r.request().method() === "PATCH" && r.ok());
    let w = saved();
    await page.getByRole("button", { name: "علّمه للتكرار" }).click();
    await w;
    w = saved();
    await page.getByLabel("موعد المراجعة").fill("2020-01-01"); // overdue, so due today
    await w;
    await page.goto("/review");
    await expect(page.getByRole("heading", { name: /مستحقة اليوم/ })).toBeVisible();
    const answered = page.waitForResponse((r) => r.url().includes("/api/reviews/") && r.ok());
    await page.getByRole("button", { name: "تذكّرت" }).first().click();
    await answered;
    const res = await request.get("/api/reviews");
    const data = await res.json();
    expect(data.upcoming.some((r: { intervalDays: number }) => r.intervalDays === 7)).toBe(true);
  });
});

test.describe("today & analytics", () => {
  test("today shows progress, goal and streak sections", async ({ page }) => {
    await page.goto("/today");
    await expect(page.getByRole("region", { name: "هدف اليوم" })).toBeVisible();
    await expect(page.getByRole("region", { name: "التقدم بحسب الفترة" })).toBeVisible();
    await page.getByRole("button", { name: "زيادة ٥ دقائق" }).click();
    await expect(page.getByRole("group", { name: "تعديل الهدف بالدقائق" })).toContainText("35");
  });

  test("analytics renders its sections without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/analytics");
    await expect(page.getByRole("region", { name: "وتيرة الإنجاز" })).toBeVisible();
    await expect(page.getByRole("region", { name: "التقدم بحسب الفترة" })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe("series, listening, books", () => {
  test("central series list and teaching-order detail", async ({ page }) => {
    await page.goto("/series");
    await expect(page.getByRole("heading", { name: "السلاسل المركزية" })).toBeVisible();
    await page.getByRole("link", { name: /الشرح المطول على نزهة النظر/ }).click();
    await expect(page.getByRole("heading", { name: "الحلقات بترتيب التدريس" })).toBeVisible();
    await expect(page.locator("ol li").first()).toContainText(/\d{2}/);
  });

  test("listening filter by available time and mark as listened", async ({ page }) => {
    await page.goto("/listening");
    await page.getByRole("button", { name: "5 د", exact: true }).click();
    const first = page.locator("ul li").filter({ has: page.getByLabel("تم الاستماع") }).first();
    await expect(first).toBeVisible();
    const before = await page.locator("ul li").filter({ has: page.getByLabel("تم الاستماع") }).count();
    await first.getByLabel("تم الاستماع").click();
    await expect(page.locator("ul li").filter({ has: page.getByLabel("تم الاستماع") })).toHaveCount(before - 1);
  });

  test("books: save page progress", async ({ page }) => {
    await page.goto("/books");
    await page.getByRole("button", { name: /بوصلة المصلح/ }).click();
    await page.getByLabel("إجمالي الصفحات").fill("200");
    await page.getByLabel("الصفحات المقروءة").fill("50");
    await page.getByLabel("الصفحات المقروءة").blur();
    await expect(page.getByRole("progressbar", { name: /بوصلة المصلح/ })).toHaveAttribute("aria-valuenow", "25");
  });
});

test.describe("command palette", () => {
  test("opens with Ctrl+K, finds a page and a video", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByPlaceholder(/ابحث عن صفحة/).fill("المكتبة");
    await page.getByRole("option", { name: "المكتبة" }).click();
    await expect(page).toHaveURL(/\/library/);

    await page.keyboard.press("Control+k");
    await page.getByPlaceholder(/ابحث عن صفحة/).fill("عدالة الرواة");
    await page.getByRole("option", { name: /عدالة الرواة/ }).first().click();
    await expect(page).toHaveURL(/\/video\/\d+/);
  });
});

test.describe("settings, export & import", () => {
  test("adds and removes a reminder", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("button", { name: "تذكير جديد" }).click();
    await expect(page.getByLabel("نوع التذكير")).toBeVisible();
    await page.getByLabel("حذف التذكير").click();
    await expect(page.getByLabel("نوع التذكير")).toHaveCount(0);
  });

  test("exports JSON and CSV; import round-trips and rejects garbage", async ({ request }) => {
    const json = await request.get("/api/export?kind=json");
    expect(json.headers()["content-disposition"]).toContain("jard-backup-");
    const backup = await json.json();
    expect(backup.app).toBe("jard");

    const csv = await (await request.get("/api/export?kind=videos")).text();
    expect(csv.startsWith("﻿id,")).toBe(true);

    const ok = await request.post("/api/import", { data: backup, headers: { "content-type": "application/json" } });
    expect(ok.status()).toBe(200);
    const bad = await request.post("/api/import", { data: { app: "jard", version: 9 }, headers: { "content-type": "application/json" } });
    expect(bad.status()).toBe(400);
    const wrongType = await request.post("/api/import", { data: "not json", headers: { "content-type": "text/plain" } });
    expect(wrongType.status()).toBe(403);
  });

  test("API rejects cross-site writes", async ({ request }) => {
    const r = await request.post("/api/videos/3/position", {
      data: { positionSec: 5 },
      headers: { "content-type": "application/json", "sec-fetch-site": "cross-site" },
    });
    expect(r.status()).toBe(403);
  });
});
