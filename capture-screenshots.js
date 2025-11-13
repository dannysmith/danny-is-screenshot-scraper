const fs = require('fs/promises');
const path = require('path');

const OUTPUT_DIR = path.join(process.cwd(), 'screenshots');
const DEVICE_SCALE_FACTOR = Number(process.env.DEVICE_SCALE_FACTOR || 2);
const BASE_SETTLE_MS = Number(process.env.BASE_SETTLE_MS || 1500);
const COLOR_SCHEMES = (process.env.COLOR_SCHEMES || 'light,dark')
  .split(',')
  .map((scheme) => scheme.trim())
  .filter(Boolean);
if (COLOR_SCHEMES.length === 0) {
  throw new Error('At least one color scheme must be specified.');
}

const PAGE_FILTER = (process.env.PAGE_FILTER || '')
  .split(',')
  .map((entry) => entry.trim())
  .filter(Boolean);

const viewports = [
  { label: 'verywide', width: 2560, height: 1440 },
  { label: 'normal', width: 1440, height: 900 },
  { label: 'laptop', width: 1280, height: 800 },
  { label: 'tablet', width: 834, height: 1112 },
  { label: 'phone', width: 390, height: 844 },
];

const pages = [
  { url: 'https://danny.is', slug: 'home' },
  { url: 'https://danny.is/now' },
  { url: 'https://danny.is/styleguide' },
  { url: 'https://danny.is/writing' },
  { url: 'https://danny.is/writing/article-styleguide', extraWaitMs: 5000 },
  { url: 'https://danny.is/writing/organisational-health/' },
  { url: 'https://danny.is/writing/moving-to-astro/' },
  { url: 'https://danny.is/notes' },
  { url: 'https://danny.is/notes/note-styleguide' },
  { url: 'https://danny.is/notes/adding-share-features/' },
  { url: 'https://danny.is/notes/loom-to-cap/' },
  { url: 'https://danny.is/notes/ghostty-terminal/' },
  { url: 'https://danny.is/notes/apples-thunderbolt-3-cables/' },
];

const slugifyUrl = (url) => {
  const { pathname } = new URL(url);
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) {
    return 'home';
  }
  return segments.join('-');
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const buildOutputPath = (slug, viewportLabel, colorScheme) =>
  path.join(OUTPUT_DIR, `${slug}--${viewportLabel}--${colorScheme}.png`);

const captureWithPlaywright = async (manifest) => {
  const playwright = require('playwright');
  const browserName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
  const browserType = playwright[browserName];
  if (!browserType) {
    throw new Error(`Unsupported browser "${browserName}".`);
  }
  const browser = await browserType.launch();
  const targetPages =
    PAGE_FILTER.length === 0
      ? pages
      : pages.filter((pageConfig) => {
          const slug = pageConfig.slug ?? slugifyUrl(pageConfig.url);
          return (
            PAGE_FILTER.includes(slug) || PAGE_FILTER.includes(pageConfig.url)
          );
        });

  if (PAGE_FILTER.length > 0 && targetPages.length === 0) {
    throw new Error(
      `PAGE_FILTER did not match any pages (received: ${PAGE_FILTER.join(', ')})`,
    );
  }

  try {
    for (const pageConfig of targetPages) {
      const slug = pageConfig.slug ?? slugifyUrl(pageConfig.url);
      for (const viewport of viewports) {
        for (const colorScheme of COLOR_SCHEMES) {
          const context = await browser.newContext({
            viewport: { width: viewport.width, height: viewport.height },
            deviceScaleFactor: DEVICE_SCALE_FACTOR,
            colorScheme,
          });
          const page = await context.newPage();
          await page.goto(pageConfig.url, { waitUntil: 'networkidle' });
          await delay(BASE_SETTLE_MS + (pageConfig.extraWaitMs || 0));
          const filePath = buildOutputPath(slug, viewport.label, colorScheme);
          await page.screenshot({
            path: filePath,
            fullPage: true,
          });
          manifest.push({
            ...viewport,
            slug,
            url: pageConfig.url,
            filePath,
            colorScheme,
            mode: 'playwright',
          });
          console.log(`Captured ${filePath}`);
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
};

async function captureScreenshots() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const manifest = [];
  await captureWithPlaywright(manifest);
  await fs.writeFile(
    path.join(OUTPUT_DIR, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8',
  );
}

captureScreenshots().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
