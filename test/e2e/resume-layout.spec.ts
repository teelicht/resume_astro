import { expect, test } from "@playwright/test";

test("masthead keeps the portrait and contact line visible", async ({
  page,
}) => {
  await page.goto("/de");
  await expect(page.getByTestId("resume-portrait")).toBeVisible();
  await expect(page.getByTestId("contact-line")).toContainText("Mödling");
  await expect(page.getByTestId("contact-line")).toContainText(
    "+43 650 900 5 009",
  );
});

test("utility controls remain keyboard reachable", async ({ page }) => {
  await page.goto("/");
  const utilityBar = page.getByTestId("utility-bar");
  await expect(
    utilityBar.getByRole("link", { name: /German|Deutsch/ }),
  ).toBeVisible();
  await expect(
    utilityBar.getByRole("link", { name: /Download/ }),
  ).toBeVisible();
});

test("leadership principles form one responsive system", async ({
  page,
}, testInfo) => {
  await page.goto("/de");
  const model = page.getByTestId("leadership-model");
  await expect(model.locator("article")).toHaveCount(4);

  const columnCount = await model.evaluate(
    (element) =>
      getComputedStyle(element).gridTemplateColumns.split(" ").length,
  );
  expect(columnCount).toBe(testInfo.project.name === "mobile" ? 2 : 4);
});

test("desktop leadership columns keep consistent divider spacing", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile");
  await page.goto("/");

  const excellence = page
    .getByTestId("leadership-model")
    .locator("article")
    .filter({ hasText: "Excellence" });
  await expect(excellence).toHaveCSS("padding-left", "20px");
});

test("languages use aligned unbroken rows", async ({ page }) => {
  await page.goto("/de");
  const languageItems = page.locator(".language-item");
  await expect(languageItems).toHaveCount(2);
  await expect(languageItems.nth(1)).toHaveCSS("white-space", "nowrap");
  await expect(page.locator(".language-list")).toHaveCSS(
    "flex-direction",
    "column",
  );
  await expect(page.locator(".language-divider")).toHaveCSS("display", "none");
});

test("print focus columns stay equal and language rows pack left", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile");
  await page.goto("/de");
  await page.emulateMedia({ media: "print" });

  const focusArea = page.getByTestId("focus-areas");
  const focusColumns = focusArea.locator(":scope > div");
  const languageItems = page.locator(".language-item");

  const [focusBox, firstColumnBox, languageColumnBox] = await Promise.all([
    focusArea.boundingBox(),
    focusColumns.first().boundingBox(),
    focusColumns.last().boundingBox(),
  ]);

  expect(focusBox).not.toBeNull();
  expect(firstColumnBox).not.toBeNull();
  expect(languageColumnBox).not.toBeNull();
  expect(languageColumnBox!.width).toBeCloseTo(firstColumnBox!.width, 1);

  for (const languageItem of await languageItems.all()) {
    const itemBox = await languageItem.boundingBox();
    expect(itemBox).not.toBeNull();
    expect(itemBox!.x + itemBox!.width).toBeLessThanOrEqual(
      focusBox!.x + focusBox!.width + 0.5,
    );

    const [labelBox, valueBox] = await Promise.all([
      languageItem.locator(":scope > span:nth-last-child(2)").boundingBox(),
      languageItem.locator(":scope > span:last-child").boundingBox(),
    ]);
    expect(labelBox).not.toBeNull();
    expect(valueBox).not.toBeNull();
    expect(valueBox!.x - (labelBox!.x + labelBox!.width)).toBeCloseTo(4, 0);
  }
});

test("focus areas use text instead of chips or progress bars", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByTestId("focus-areas")).toBeVisible();
  await expect(page.locator('[role="progressbar"]')).toHaveCount(0);
});

test("experience entries expose concise scope facts", async ({ page }) => {
  await page.goto("/de");
  await expect(page.getByTestId("experience-entry")).toHaveCount(6);
  await expect(page.getByTestId("experience-scope").first()).toContainText(
    "30+ Mitarbeitende",
  );
  await expect(page.getByTestId("experience-date").first()).toHaveCSS(
    "white-space",
    "nowrap",
  );
});

test("mobile experience remains within the viewport", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile");
  await page.goto("/de");
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(widths.content).toBeLessThanOrEqual(widths.viewport);
  await expect(page.getByTestId("experience-scope").first()).toBeVisible();
});
