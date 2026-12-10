import { expect, test } from "@playwright/test";

test.use({ isMobile: true, hasTouch: true, timezoneId: "Europe/Warsaw" });

for (const width of [320, 390, 430]) {
  test(`resident tasks on a ${width}px phone`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.clock.setFixedTime(new Date("2026-12-10T07:07:00+01:00"));
    await page.goto("/");
    await page.getByRole("dialog").getByRole("button", { name: "Zamknij" }).tap();

    const buses = page.locator("#transport");
    const upcoming = buses.getByRole("list");
    await expect(upcoming.getByRole("listitem")).toHaveCount(2);
    await expect(upcoming.getByRole("listitem").first()).toContainText("7:08");
    await expect(upcoming).toContainText("Tylko do dworca w Mińsku Mazowieckim");
    await expect(upcoming).toContainText("Tylko w dni nauki szkolnej");
    await buses.getByRole("button", { name: "Dobre" }).tap();
    await expect(upcoming.getByRole("listitem").first()).toContainText("7:25");
    await buses.getByText("Pełny rozkład · Dobre", { exact: true }).tap();
    await expect(buses.getByText("22:45", { exact: true })).toBeVisible();

    const waste = page.locator("#odpady");
    await expect(waste.getByRole("heading", { name: "Wystaw worki" }).locator("..")).toContainText("16 grudnia 2026");
    await expect(waste.getByRole("heading", { name: "Wystaw worki" }).locator("..")).toContainText("do godz. 7:00");
    await expect(waste.getByRole("heading", { name: "PSZOK w Moczydłach" }).locator("..")).toContainText("8:00–12:00");

    const calendar = page.locator("#kalendarz");
    await expect(calendar).toContainText("grudzień 2026");
    await calendar.getByRole("button", { name: /Następny/ }).tap();
    await expect(calendar).toContainText("styczeń 2027");
    await expect(calendar).toContainText("21 stycznia");
    await calendar.getByRole("button", { name: /Poprzedni/ }).tap();
    await expect(calendar).toContainText("grudzień 2026");

    const places = page.locator("#miejsca");
    await expect(places.getByRole("link", { name: /Pokaż na mapie: Urząd/ })).toHaveAttribute("href", /maps\/search/);
    await places.getByRole("button", { name: /Kultura/ }).tap();
    const href = await places.getByRole("link", { name: /Pokaż na mapie: Społeczne Muzeum/ }).getAttribute("href");
    expect(new URL(href!).searchParams.get("query")).toBe("ul. Kościuszki 2, 05-307 Dobre");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
