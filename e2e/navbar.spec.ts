import { test, expect } from "@playwright/test";

// The header (logo · » menu / nav links) must render in full and never be
// clipped or overlap itself at any of these widths.
const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440];

for (const width of WIDTHS) {
  test(`navbar renders fully (not clipped) at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    // Let hydration + the priority-nav measuring pass settle.
    await page.waitForTimeout(400);

    const info = await page.evaluate(() => {
      const header = document.querySelector("header");
      if (!header) return null;
      const rect = (el: Element | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, width: r.width };
      };
      const bar = header.firstElementChild;
      const logo = header.querySelector('a[href="/"]');
      const moreBtn = header.querySelector(
        'nav button[aria-expanded]',
      );
      const inlineNavLinks = header.querySelectorAll("nav a");

      const logoR = logo!.getBoundingClientRect();
      // Whatever sits right of the logo: the » menu or the first nav link.
      const next = moreBtn ?? inlineNavLinks[0] ?? null;
      const nextR = next?.getBoundingClientRect() ?? null;

      return {
        vw: document.documentElement.clientWidth,
        bar: rect(bar),
        logo: rect(logo),
        more: rect(moreBtn),
        inlineNavLinkCount: inlineNavLinks.length,
        // The logo must sit clear of whatever follows it.
        logoOverlapsNext: nextR ? logoR.right > nextR.left + 0.5 : false,
      };
    });

    expect(info, "header present").not.toBeNull();
    const h = info!;

    // Nothing clipped off the left or right edge of the viewport.
    expect(h.logo!.left, "logo clipped on the left").toBeGreaterThanOrEqual(
      -0.5,
    );
    expect(h.bar!.right, "header bar wider than viewport").toBeLessThanOrEqual(
      h.vw + 0.5,
    );

    // Key elements actually rendered.
    expect(h.logo!.width, "logo not rendered").toBeGreaterThan(0);

    // No overlapping header items.
    expect(h.logoOverlapsNext, "logo overlaps the next item").toBe(false);

    // Navigation stays reachable: inline links (desktop) or the » menu (mobile).
    expect(
      h.inlineNavLinkCount > 0 || h.more !== null,
      "no inline nav links and no » overflow menu",
    ).toBe(true);
  });
}

test("mobile menu prioritizes everyday services and opens the calendar", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.clock.setFixedTime(new Date("2027-02-05T12:00:00+01:00"));
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Nawigacja główna" });
  const menu = nav.getByRole("button", { name: "Menu", exact: true });
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("link")).toHaveCount(0);
  await expect(page.locator(".village-hero a[href='#kalendarz']:visible")).toHaveCount(0);
  await menu.click();
  const links = nav.getByRole("link");
  await expect(links.nth(0)).toHaveText("Odpady");
  await expect(links.nth(1)).toHaveText("Autobusy");
  await expect(links.last()).toHaveText("Pomoc sąsiedzka");
  await nav.getByRole("link", { name: "Kalendarz" }).click();
  await expect(page).toHaveURL(/#kalendarz$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});
