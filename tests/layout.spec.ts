import { expect, test, type Page } from "@playwright/test";

// What a visitor sees before scrolling, and a guard against pages that scroll
// sideways. The full-page snapshots in screens.spec.ts would not catch either:
// a full-page shot is as wide as the page, overflow and all, and says nothing
// about where the first screen ends.

// Phone sizes are the visible area with the browser's own bars taken off.
const phones = [
  { name: "iphone", width: 390, height: 664 },
  { name: "small-phone", width: 360, height: 600 },
] as const;
const desktop = { name: "desktop", width: 1440, height: 900 } as const;

const themes = ["light", "dark"] as const;

// Every kind of page: home, both lists, a doc and a piece of writing.
const pages = ["/", "/articles/", "/docs/", "/docs/nyctraincal/", "/articles/dinner-party-tablet/"];

async function setUp(page: Page, baseURL: string | undefined, theme: string): Promise<void> {
  // Only the site under test; outside requests can hang and change on their own.
  const origin = new URL(baseURL ?? "http://127.0.0.1").origin;
  await page.route(
    (url) => url.origin !== origin && url.protocol !== "data:",
    (route) => route.abort(),
  );
  await page.addInitScript((t: string) => {
    window.localStorage.setItem("theme", t);
    window.localStorage.setItem("skyline", "2026-05-16-1752"); // the footer picture is random otherwise
  }, theme);
}

/** Waits for the images on screen and the web fonts, so a shot never catches them half-loaded. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.images).map((img) => img.decode().catch(() => undefined)));
    await document.fonts.ready;
  });
}

for (const size of [...phones, desktop]) {
  const isPhone = size !== desktop;
  for (const theme of themes) {
    test.describe(`first screen ${size.name} ${theme}`, () => {
      test.use({
        viewport: { width: size.width, height: size.height },
        isMobile: isPhone,
        hasTouch: isPhone,
        colorScheme: theme,
      });

      test("home", async ({ page, baseURL }) => {
        await setUp(page, baseURL, theme);
        await page.goto("/", { waitUntil: "load" });
        await settle(page);
        if (isPhone) {
          // The intro and contact links fit on the first screen, with the arrow
          // to the projects showing at the bottom.
          await expect(page.getByRole("link", { name: "LinkedIn" })).toBeInViewport({ ratio: 1 });
          await expect(page.getByRole("link", { name: "Scroll down to projects" })).toBeInViewport({ ratio: 1 });
        }
        await expect(page).toHaveScreenshot(`home-first-screen-${size.name}-${theme}.png`, {
          fullPage: false,
        });
      });
    });
  }
}

const widths = [320, 360, 390, 768, 1024, 1440];

for (const width of widths) {
  test.describe(`no sideways scroll at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 }, isMobile: width < 640, hasTouch: width < 640 });

    for (const path of pages) {
      test(path, async ({ page, baseURL }) => {
        await setUp(page, baseURL, "light");
        await page.goto(path, { waitUntil: "load" });
        await settle(page);
        const { scrollWidth, clientWidth, culprits } = await page.evaluate(() => {
          const clientWidth = document.documentElement.clientWidth;
          const culprits = Array.from(document.querySelectorAll("body *"))
            .filter((el) => el.getBoundingClientRect().right > clientWidth + 1)
            .slice(0, 5)
            .map((el) => `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").slice(0, 60)}`);
          return { scrollWidth: document.documentElement.scrollWidth, clientWidth, culprits };
        });
        expect(scrollWidth, `wider than the screen; past the edge: ${culprits.join(", ") || "a hidden or ::after box"}`).toBeLessThanOrEqual(clientWidth);
      });
    }
  });
}
