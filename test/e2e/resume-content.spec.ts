import { expect, test } from "@playwright/test";

test("English profile uses the concise leadership statement", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByText(/I build product teams that translate technical complexity/),
  ).toBeVisible();
});

test("German profile uses the concise leadership statement", async ({
  page,
}) => {
  await page.goto("/de");
  await expect(
    page.getByText(/Ich baue Produktteams auf, die technische Komplexität/),
  ).toBeVisible();
});

test("English languages show levels without zero-percent bars", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("Native", { exact: true })).toBeVisible();
  await expect(page.getByText("Fluent", { exact: true })).toBeVisible();
  await expect(page.locator('[style*="width: 0%"]')).toHaveCount(0);
});

test("German languages show levels without zero-percent bars", async ({
  page,
}) => {
  await page.goto("/de");
  await expect(page.getByText("Muttersprache", { exact: true })).toBeVisible();
  await expect(page.getByText("Fließend", { exact: true })).toBeVisible();
  await expect(page.locator('[style*="width: 0%"]')).toHaveCount(0);
});
