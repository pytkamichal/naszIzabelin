import { expect, test } from "@playwright/test";

test("both calendar feeds include the full 2027 schedule", async ({ request }) => {
  for (const path of ["/odpady.ics", "/kalendarz.ics"]) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    const feed = await response.text();
    expect(feed.match(/UID:waste-2027-/g)).toHaveLength(26);
    expect(feed).toContain("UID:waste-2027-09-02-bags");
    expect(feed).toContain("UID:waste-2027-09-30-bags");
    expect(feed).toContain("UID:waste-2027-10-07-bulky");
    expect(feed).toContain("UID:waste-2026-12-16-bags");
  }
});

test("first visit in January offers the schedule once", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.clock.setFixedTime(new Date("2027-01-31T23:59:59+01:00"));
  await page.goto("/");

  const notice = page.getByRole("dialog", { name: /Harmonogram odbioru odpadów/ });
  await expect(notice).toBeVisible();
  await expect(notice.getByRole("button", { name: "Dodaj do kalendarza" })).toBeVisible();
  const download = page.waitForEvent("download");
  await notice.getByRole("link", { name: /Pobierz/ }).click();
  expect((await download).suggestedFilename()).toBe("odpady-izabelin.ics");
  await expect(notice).toBeHidden();

  await page.reload();
  await expect(page.locator("#odpady")).toContainText("18 lutego 2027");
  await expect(notice).toBeHidden();
});

test("from midnight in Poland the schedule is available without the notice", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-02-01T00:00:00+01:00"));
  await page.goto("/#odpady");
  const waste = page.locator("#odpady");
  await expect(waste).toContainText("18 lutego 2027");
  await expect(page.getByRole("dialog")).toBeHidden();
  const href = await waste.getByRole("link", { name: /Pobierz harmonogram/ }).getAttribute("href");
  const file = await page.request.get(href!);
  expect(file.ok()).toBe(true);
  expect(file.headers()["content-type"]).toContain("image/jpeg");
});
