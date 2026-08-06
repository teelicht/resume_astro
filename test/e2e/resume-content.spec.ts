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

test("English leadership pillars and job history retain their full copy", async ({
  page,
}) => {
  await page.goto("/");

  for (const passage of [
    "Trust does not need to be earned first",
    "Only those who dare to take risks and address mistakes openly",
    "The specialists know the \"how\"",
    "Employee development is not just a gain for the organisation",
    "including ERP integration and data warehouse ETL processes",
    "applying Kanban and Flight Levels methodologies",
    "introduced XRay for Jira for test management and reporting",
    "The shop was successfully delivered and went into production",
    "secured the City of Vienna as our primary client",
    "managed 15 web and mobile developers",
  ]) {
    await expect(page.getByText(passage, { exact: false })).toBeVisible();
  }
});

test("German leadership pillars and job history retain their full copy", async ({
  page,
}) => {
  await page.goto("/de");

  for (const passage of [
    "Mein Vertrauen muss man sich nicht erst verdienen",
    "Nur wer sich traut, Risiken einzugehen und Fehler offen anzusprechen",
    "Die Spezialisten wissen das „Wie“",
    "eine notwendige Investition in die persönliche Zukunft",
    "End-to-End-Entwicklung und Wartung unserer Online-Shops",
    "Kanban und Flight-Levels basierte",
    "führte ich XRay für Jira",
    "Der Shop ging schlußendlich erfolgreich produktiv",
    "Als primären Kunden gewannen wir die Stadt Wien",
    "verantwortete ich ein Team von 15 Web- und Mobile-Entwicklern",
  ]) {
    await expect(page.getByText(passage, { exact: false })).toBeVisible();
  }
});
