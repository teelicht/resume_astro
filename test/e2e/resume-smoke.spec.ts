import { expect, test } from "@playwright/test";

for (const route of ["/", "/de"]) {
  test(`${route} renders without horizontal overflow`, async ({
    page,
  }, testInfo) => {
    await page.goto(route);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Thomas Lichtenecker",
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Thomas Lichtenecker" }),
    ).toBeVisible();

    const widths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(widths.content).toBeLessThanOrEqual(widths.viewport);

    if (testInfo.project.name === "mobile") {
      const document = page.locator(".resume-document");
      const documentBox = await document.boundingBox();
      expect(documentBox).not.toBeNull();
      expect(documentBox!.x).toBe(0);
      expect(documentBox!.width).toBe(390);
      await expect(document).toHaveCSS("box-shadow", "none");

      const portraitBox = await page
        .getByTestId("resume-portrait")
        .boundingBox();
      expect(portraitBox).not.toBeNull();
      expect(portraitBox!.x + portraitBox!.width).toBeLessThanOrEqual(390);

      for (const locator of await page.locator("a, button").all()) {
        const box = await locator.boundingBox();
        if (box) expect(box.x + box.width).toBeLessThanOrEqual(390);
      }
    }
  });
}
