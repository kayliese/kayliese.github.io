import { test, expect } from "@playwright/test";

test("tablet and short-desktop layouts keep visible section context", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "About", exact: true }),
  ).toBeVisible();
  expect(
    await page
      .locator(".about-copy > p")
      .first()
      .evaluate((paragraph) => paragraph.getBoundingClientRect().width),
  ).toBeLessThanOrEqual(600);
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(
    page.getByRole("heading", { name: "About", exact: true }),
  ).toBeVisible();
});

test("theme switches in both directions and persists after reload", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("theme switching remains usable when local storage is blocked", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage unavailable");
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("reduced motion and keyboard navigation are respected", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  await page.locator("summary").first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details").first()).toHaveAttribute("open", "");
});

test("content and project details work without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".project-diagram").first()).toBeVisible();
  await expect(page.locator("#theme-button")).toBeHidden();
  await page.locator("summary").first().click();
  await expect(page.locator("details").first()).toHaveAttribute("open", "");
  await context.close();
});

test("résumé and contact destinations are real", async ({ page, request }) => {
  await page.goto("/");
  const resume = page.getByRole("link", { name: /r[ée]sum[ée]/i });
  await expect(resume).toHaveAttribute("href", "/Kayliese-Smith-Resume.pdf");
  const pdf = await request.get("/Kayliese-Smith-Resume.pdf");
  expect(pdf.ok()).toBe(true);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await expect(page.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/kayliesesmith/",
  );
  await expect(page.locator(".email-link")).toHaveAttribute(
    "href",
    "mailto:kayliese99@gmail.com",
  );
});

for (const theme of ["dark", "light"]) {
  for (const width of [1440, 768, 390, 320]) {
    test(`${theme} layout fits at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(
        (value) => localStorage.setItem("portfolio-theme", value),
        theme,
      );
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page.screenshot({
        path: `/tmp/kayliese-chrome-${theme}-${width}.png`,
        fullPage: true,
      });
    });
  }
  test(`${theme} automated WCAG AA checks pass`, async ({ page }) => {
    const { default: AxeBuilder } = await import("@axe-core/playwright");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(
      (value) => localStorage.setItem("portfolio-theme", value),
      theme,
    );
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test("header navigation stays visible and follows the section", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const name = page.locator(".site-header");
  const before = await name.boundingBox();
  await page.getByRole("link", { name: "Experience", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Experience", exact: true }),
  ).toHaveAttribute("aria-current", "location");
  const after = await name.boundingBox();
  expect(Math.abs(after!.y - before!.y)).toBeLessThan(2);
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Projects", exact: true }),
  ).toHaveAttribute("aria-current", "location");
});

for (const theme of ["dark", "light"]) {
  test(`${theme} phone navigation and content remain accessible`, async ({
    page,
  }) => {
    const { default: AxeBuilder } = await import("@axe-core/playwright");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(
      (value) => localStorage.setItem("portfolio-theme", value),
      theme,
    );
    await page.goto("/");
    await expect(page.getByRole("link", { name: "LinkedIn" })).toBeInViewport();
    const projects = page.getByRole("link", { name: "Projects", exact: true });
    await projects.click();
    await expect(
      page.getByRole("heading", { name: "Projects", exact: true }),
    ).toBeInViewport();
    // The compact section bar stays pinned at the top while the page scrolls.
    await expect(page.locator(".section-nav")).toBeInViewport();
    await expect(projects).toHaveAttribute("aria-current", "location");
    await page.locator("summary").first().click();
    await expect(page.locator("details").first()).toHaveAttribute("open", "");
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  });
}

for (const reduced of [false, true]) {
  test(`project artwork and icon links work with reduced motion ${reduced}`, async ({
    page,
  }) => {
    await page.emulateMedia({
      reducedMotion: reduced ? "reduce" : "no-preference",
    });
    await page.goto("/");
    for (const name of ["GitHub", "LinkedIn", "Email"]) {
      const link = page.getByRole("link", { name, exact: true });
      await expect(link).toBeVisible();
      await expect(link.locator("svg")).toHaveCount(1);
    }
    const art = page.locator(".project-art").first();
    await art.scrollIntoViewIfNeeded();
    const tier = art.locator(".tier").first();
    await expect(tier).toBeVisible();
    if (!reduced) {
      await expect(tier).toHaveCSS("animation-play-state", "running");
      await page.getByRole("button", { name: "Pause animations" }).click();
    }
    if (reduced) await expect(tier).toHaveCSS("animation-name", "none");
    else await expect(tier).toHaveCSS("animation-play-state", "paused");
  });
}

test("rendered background animates, pauses and restores its fallback", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator(".hero-atmosphere");
  await expect(hero).toHaveAttribute("data-ready", "true");
  const canvas = hero.locator("canvas");
  const first = await canvas.screenshot();
  await expect
    .poll(async () => (await canvas.screenshot()).equals(first))
    .toBe(false);
  await page.getByRole("button", { name: "Pause animations" }).click();
  await expect(hero).toHaveAttribute("data-motion", "paused");
  await expect(page.locator(".signal").first()).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  await page.getByRole("button", { name: "Play animations" }).click();
  await expect(hero).toHaveAttribute("data-motion", "playing");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(hero).toHaveAttribute("data-motion", "playing");
  await canvas.evaluate((el) =>
    (el as HTMLCanvasElement)
      .getContext("webgl2")
      ?.getExtension("WEBGL_lose_context")
      ?.loseContext(),
  );
  await expect(hero.locator(".fold-one")).toBeVisible();
});

test("About paragraphs reveal once on scroll and contact stays visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const paragraphs = page.locator(".about-copy > p");
  const first = paragraphs.first();
  const last = paragraphs.last();
  await expect(first).toHaveCSS("opacity", "0");
  await expect(last).toHaveCSS("opacity", "0");
  await expect(page.locator(".content-footer")).toHaveCSS("opacity", "1");
  await expect(page.locator(".content-footer .reveal-group, .content-footer.reveal-group")).toHaveCount(0);
  await first.scrollIntoViewIfNeeded();
  await expect(first).toHaveCSS("opacity", "1");
  await last.scrollIntoViewIfNeeded();
  await expect(last).toHaveCSS("opacity", "1");
  await page.locator("h1").scrollIntoViewIfNeeded();
  await expect(first).toHaveCSS("opacity", "1");
});
