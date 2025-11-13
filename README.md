# Screenshot Capture Workflow

This workspace automates responsive/light–dark captures of the key `danny.is` pages for downstream design analysis.

## Prerequisites

- [pnpm](https://pnpm.io/) installed on your machine.
- Playwright browsers installed once via:

  ```bash
  pnpm exec playwright install
  ```

## Capture all pages

1. (Optional) remove any previous output:

   ```bash
   rm -rf screenshots
   ```

2. Run the capture script:

   ```bash
   pnpm exec node capture-screenshots.js
   ```

The script iterates the predefined page list (`capture-screenshots.js`) and records every combination of:

- Viewports: verywide (2560×1440), normal (1440×900), laptop (1280×800), tablet (834×1112), phone (390×844)
- Color schemes: light and dark (configurable)
- Device scale factor: 2× by default

Each PNG uses the naming pattern `<slug>--<viewport>--<color-scheme>.png` and is stored in `screenshots/` alongside a `manifest.json` describing all metadata (URL, slug, viewport dimensions, color scheme, capture mode). See `SCREENSHOTS.md` for the slug ↔ URL table.

## Targeted reruns

You can regenerate just a subset of pages by passing `PAGE_FILTER`. Values can be either slugs or full URLs and are comma-separated. Example—rerun the article style guide only:

```bash
PAGE_FILTER=writing-article-styleguide pnpm exec node capture-screenshots.js
```

The script validates that the filter matches at least one entry and will error if it does not.

## Runtime configuration

Environment variables let you tweak the render behavior without editing code:

| Variable | Default | Purpose |
| --- | --- | --- |
| `COLOR_SCHEMES` | `light,dark` | Comma-separated values sent to Playwright’s `colorScheme`. Use `light` if you want a single theme. |
| `DEVICE_SCALE_FACTOR` | `2` | Controls pixel density (increase for higher-resolution captures). |
| `BASE_SETTLE_MS` | `1500` | Global wait (ms) after `networkidle` before capturing. The article-styleguide page already adds an extra 5000 ms to ensure its delayed content renders. |
| `PAGE_FILTER` | _(empty)_ | Limits the run to matching slugs/URLs. |
| `PLAYWRIGHT_BROWSER` | `chromium` | Choose `webkit` or `firefox` if you prefer those engines. |

Example: capture only light theme laptop/tablet shots at 3× DPR for two pages:

```bash
COLOR_SCHEMES=light \
DEVICE_SCALE_FACTOR=3 \
PAGE_FILTER=writing-article-styleguide,writing-moving-to-astro \
pnpm exec node capture-screenshots.js
```

## Notes

- The script launches real Playwright browser contexts, so macOS sandbox restrictions may require running outside headless/non-sandboxed environments. If Playwright cannot launch, install the browsers again or run headed (`PLAYWRIGHT_HEADLESS=0`).
- Every rerun overwrites existing PNGs with matching filenames; delete individual files if you want to keep older captures.
