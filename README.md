# keenant.com

My personal website.

## Unused domains

`workers/domain-redirects/` is a Cloudflare Worker that sends domains I own but
don't use to [/domains](https://keenant.com/domains/) (`src/pages/domains.astro`),
which lists them for sale. Its `wrangler.jsonc` says how to add a domain.

## Photos in the footer

Every page ends with one of the photos in `src/data/skylines.json`, drawn in
text characters and picked at random on each load. Its date links to the photo
under `/photos/`. To add one, append `{"name": "2025-04-12", "clock": "2025-04-12-1139", "subtitle": "...", "alt": "..."}`:
the day it was taken (add `-2` for a second that day) and the date and time the
camera recorded, which finds the original. Then run (needs Pillow and numpy):

```bash
python3 scripts/skyline.py FOLDER_WITH_THE_ORIGINALS 2025-04-12
```

The published copies are resized, converted to sRGB and stripped of all
metadata, including GPS. Tests pin one photo with `localStorage.skyline`.

## Screenshot tests

`tests/screens.spec.ts` takes full-page Playwright screenshots of the home
page, `/articles/`, `/docs/` and one article, in light and dark themes, at phone
(390x844) and desktop (1440x900) widths. The baselines live in
`tests/__screenshots__/`. The deploy workflow runs them first, and a
failing snapshot stops the deploy.

`tests/layout.spec.ts` covers what full-page shots miss:

- the home page's first screen (no scrolling) at two phone sizes and desktop,
  with a check that the contact links and the down arrow fit on a phone;
- that no page scrolls sideways, at widths from 320px to 1440px.

Fonts render differently on different machines, so the tests always run in
the official Playwright Docker image (the same one CI uses). You need Docker.

```sh
npm run test:screens          # compare against the baselines
npm run test:screens:update   # rewrite the baselines after a deliberate change
```

After an update, look at the changed PNGs before committing them. When a run
fails, open `playwright-report/index.html` for the expected, actual and diff
images; in CI the report is uploaded as the `playwright-report` artifact.

When you upgrade `@playwright/test`, change the image tag in `package.json`
and `.github/workflows/pages.yml` to the same version and update the
baselines.

The footer's copyright year is the build year, so the tests mask it
(`data-copyright-year` in `BaseLayout.astro`, set in `tabular-nums` so its
width doesn't change); a new year doesn't fail the snapshots.
