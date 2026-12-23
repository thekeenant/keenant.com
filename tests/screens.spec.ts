import { expect, test, type Page } from "@playwright/test";

// Full-page snapshots of the main pages, in both themes, at a phone and a
// desktop width. Articles that embed another site in an iframe (gedcheck) are
// left out: the embedded page changes on its own schedule.
const pages = [
  { name: "home", path: "/" },
  { name: "articles", path: "/articles/" },
  { name: "docs", path: "/docs/" },
  { name: "article-dinner-party-tablet", path: "/articles/dinner-party-tablet/" },
] as const;

const themes = ["light", "dark"] as const;

const viewports = [
  { name: "phone", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

/** Loads every image (lazy ones too) and the web fonts before a snapshot. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const images = Array.from(document.images);
    for (const img of images) img.loading = "eager";
    await Promise.all(
      images.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.addEventListener("load", () => resolve(), { once: true });
              img.addEventListener("error", () => resolve(), { once: true });
            }),
      ),
    );
    await Promise.all(images.map((img) => img.decode().catch(() => undefined)));
    await document.fonts.ready;
  });
}

for (const viewport of viewports) {
  for (const theme of themes) {
    test.describe(`${viewport.name} ${theme}`, () => {
      test.use({
        viewport: { width: viewport.width, height: viewport.height },
        colorScheme: theme,
      });

      test.beforeEach(async ({ page, baseURL }) => {
        // Only the site under test: an outside script (analytics, fonts from a CDN) can hold a
        // request open, so the page never settles, and it changes on its own schedule anyway.
        const origin = new URL(baseURL ?? "http://127.0.0.1").origin;
        await page.route(
          (url) => url.origin !== origin && url.protocol !== "data:",
          (route) => route.abort(),
        );
        // BaseLayout reads localStorage "theme" before first paint.
        await page.addInitScript((t: string) => {
          window.localStorage.setItem("theme", t);
          window.localStorage.setItem("skyline", "2026-05-16-1752"); // random otherwise
        }, theme);
      });

      for (const { name, path } of pages) {
        test(name, async ({ page }) => {
          await page.goto(path, { waitUntil: "load" });
          await expect(page.locator(".skyline .text").first()).not.toBeEmpty();
          await expect(page.locator("iframe")).toHaveCount(0);
          const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
          expect(isDark).toBe(theme === "dark");
          await settle(page);
          await expect(page).toHaveScreenshot(`${name}-${viewport.name}-${theme}.png`, {
            fullPage: true,
            // The footer year is the build year; masking it (with
            // tabular-nums keeping its width fixed) stops January from
            // failing every snapshot.
            mask: [page.locator("[data-copyright-year]")],
          });
        });
      }
    });
  }
}
