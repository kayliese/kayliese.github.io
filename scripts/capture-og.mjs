import { chromium } from "@playwright/test";

// Render the social sharing card from the site's own palette, type, and artwork.
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
  });
  const origin = new URL(
    process.env.PORTFOLIO_PREVIEW_URL ?? "http://127.0.0.1:4173",
  ).origin;
  await page.goto(origin);
  const stylesheet = await page
    .locator('link[rel="stylesheet"]')
    .first()
    .getAttribute("href");
  if (!stylesheet) throw new Error("Portfolio stylesheet is missing");
  // Render on the preview origin so the card can reuse its local fonts.
  const cardUrl = new URL("/__capture-card", origin).href;
  await page.route(cardUrl, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html data-theme="dark"><head></head><body></body></html>',
    }),
  );
  await page.goto(cardUrl);
  await page.addStyleTag({ url: new URL(stylesheet, origin).href });
  await page.evaluate(async (origin) => {
    await document.fonts.ready;
    document.documentElement.style.background = "#0c1519";
    document.body.style.margin = "0";
    document.body.innerHTML = `
      <div id="og-card" style="
        position: relative;
        z-index: 60;
        box-sizing: border-box;
        width: 1200px;
        height: 630px;
        display: flex;
        align-items: center;
        gap: 56px;
        padding: 72px 80px;
        background: radial-gradient(70% 85% at 82% 20%, rgba(114, 75, 57, 0.3), transparent 68%), radial-gradient(90% 70% at 12% -10%, #162127, transparent 58%), #0c1519;
        color: #f1e9dd;
        font-family: 'Prompt', sans-serif;
        overflow: hidden;
      ">
        <div style="flex: 1 1 auto; min-width: 0;">
          <p style="margin: 0 0 22px; font-size: 15px; font-weight: 500; letter-spacing: 2px; text-transform: uppercase; color: #cf9d7b;">
            Software Engineer
          </p>
          <p style="margin: 0 0 26px; font-size: 72px; font-weight: 500; line-height: 1.04; letter-spacing: -0.5px; text-transform: uppercase;">
            Kayliese<br />Smith
          </p>
          <p style="margin: 0; max-width: 560px; font-size: 22px; line-height: 1.55; color: #b8ac9e;">
            Cloud applications, reliable services, and the tools that connect them.
            C#, .NET, and Microsoft Azure.
          </p>
          <p style="margin: 34px 0 0; font-size: 14px; font-weight: 500; letter-spacing: 1.4px; text-transform: uppercase; color: #cf9d7b;">
            kayliese.github.io
          </p>
        </div>
        <img
          src="${origin}/chrome-sculpture.png"
          alt=""
          width="430"
          height="358"
          style="flex: 0 0 auto; width: 430px; height: auto; object-fit: contain;"
        />
      </div>`;
    await document.fonts.ready;
    await document.querySelector("img").decode();
  }, origin);
  await page.locator("#og-card").screenshot({ path: "public/og-image.png" });
} finally {
  await browser.close();
}
