# keenant.com repo rules for coding agents

A personal website: Astro, static, on GitHub Pages. `AGENTS.md` is a symlink
to this file. README.md covers the photo footer, the screenshot tests and the
unused domains.

## Layout
- `src/pages/`, `src/layouts/`, `src/components/`: the site.
- `src/content/articles/`: the articles. They are the owner's writing: do not
  reword them unless asked.
- `src/data/`: projects, site links and the footer photos.
- `public/`: files served as they are. `workers/`: a Cloudflare Worker.
- `tests/`: Playwright screenshots and layout checks.

## Checks
- `scripts/dev/check.sh` answers "is this good so far?" in seconds. Run it as
  you work; the Stop hook runs it too.
- After a visual change also run `npm run test:screens` (needs Docker). Update
  the baselines only for a change you meant, and look at the new images first.
- If a tool can check a rule, add the check instead of a sentence here. An
  exception goes in `scripts/dev/conventions-allow.txt` with its reason.

## Merging and deploying
- Work on a branch with a pull request and merge it with
  `scripts/dev/merge.sh`.
- Every push to main deploys the site, once the build and the screenshot tests
  pass (`.github/workflows/pages.yml`). To undo a deploy, revert the commit.
- `.bootstrap` says which level of the shared repo rules this site keeps to.

## Never
- Commit photos with metadata: `scripts/skyline.py` strips it, GPS included.
- Commit secrets or `.env` files. This repo is public.
