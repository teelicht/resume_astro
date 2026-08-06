import { expect, test } from "@playwright/test";

for (const route of ["/", "/de"]) {
  test(`${route} renders without horizontal overflow`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("h1")).toContainText("Thomas Lichtenecker");
    await expect(
      page.getByRole("img", { name: "Thomas Lichtenecker" }),
    ).toBeVisible();

    const widths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(widths.content).toBeLessThanOrEqual(widths.viewport);
  });
}
