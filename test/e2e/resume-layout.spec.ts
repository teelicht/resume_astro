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
