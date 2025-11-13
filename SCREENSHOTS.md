# Screenshot naming

All screenshots are stored in `screenshots/` using the pattern `<slug>--<viewport>--<color-scheme>.png`. The slug is derived from the URL path so related pages stay grouped together, the viewport suffix encodes the responsive breakpoint that was captured, and the trailing color-scheme flag differentiates light/dark renders.

| Viewport label | Size (width × height) | Notes |
| --- | --- | --- |
| `verywide` | 2560 × 1440 | 5K/ultra-wide desktop coverage |
| `normal` | 1440 × 900 | Typical external display |
| `laptop` | 1280 × 800 | 13″ laptop baseline |
| `tablet` | 834 × 1112 | iPad Pro portrait footprint |
| `phone` | 390 × 844 | iPhone 14/15 reference size |

## Page ↔ slug map

| URL | Slug in filename |
| --- | --- |
| `https://danny.is` | `home` |
| `https://danny.is/now` | `now` |
| `https://danny.is/styleguide` | `styleguide` |
| `https://danny.is/writing` | `writing` |
| `https://danny.is/writing/article-styleguide` | `writing-article-styleguide` |
| `https://danny.is/writing/organisational-health/` | `writing-organisational-health` |
| `https://danny.is/writing/moving-to-astro/` | `writing-moving-to-astro` |
| `https://danny.is/notes` | `notes` |
| `https://danny.is/notes/note-styleguide` | `notes-note-styleguide` |
| `https://danny.is/notes/adding-share-features/` | `notes-adding-share-features` |
| `https://danny.is/notes/loom-to-cap/` | `notes-loom-to-cap` |
| `https://danny.is/notes/ghostty-terminal/` | `notes-ghostty-terminal` |
| `https://danny.is/notes/apples-thunderbolt-3-cables/` | `notes-apples-thunderbolt-3-cables` |

For convenience, a `screenshots/manifest.json` file includes the URL, slug, viewport dimensions, color scheme, and capture mode for every PNG.

## Regenerating

1. Install the browsers once with `pnpm exec playwright install`.
2. Run `pnpm exec node capture-screenshots.js` to capture the defaults (retina DPR, light + dark).
3. Optional environment variables:
   - `COLOR_SCHEMES=light` (comma-separated list) to limit captures.
   - `DEVICE_SCALE_FACTOR=3` to raise pixel density on very high-resolution displays.
   - `BASE_SETTLE_MS=2000` changes the global post-load wait (the article-styleguide page already adds an extra 5 s on top to let the delayed content render).
   - `PAGE_FILTER=writing-article-styleguide` (comma-separated slugs or full URLs) to regenerate only specific pages.
