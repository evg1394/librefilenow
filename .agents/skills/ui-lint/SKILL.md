---
name: ui-lint
description: Run targeted LibreGet UI audits with lintapple and Playwright.
---

# UI lint workflow

Use the repository's targeted UI linter after changing a Svelte route or shared shell.

## Commands

- `pnpm lint:ui /settings` audits one route in dark and light themes.
- `pnpm lint:ui --shell` audits the core desktop shell routes.
- `pnpm lint:ui /settings --all-themes` audits a route in all themes.
- `pnpm lint:ui:update /settings` updates the recorded baseline after reviewing and fixing findings.

The app linter uses `ui-policy.app.json` for desktop dimensions, control sizes, typography, and color-scheme policy. Route findings are compared with `scripts/ui-lint-baseline.json`; do not increase baseline counts merely to silence new findings.

## Workflow

1. Read `DESIGN.md` and the shared style tokens before changing visual UI.
2. Run the narrowest relevant route audit, or `--shell` for shared frame changes.
3. Fix newly introduced findings rather than raising the baseline.
4. Run `pnpm test` and `pnpm check`.
