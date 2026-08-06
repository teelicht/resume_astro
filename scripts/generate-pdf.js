import { chromium } from "playwright";

const PORT = process.env.PORT || 4325;

const generatePdf = async (page, url, path) => {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.emulateMedia({ media: "print" });
  await page.pdf({
    path,
    preferCSSPageSize: true,
    printBackground: true,
  });
};

const main = async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.setViewportSize({ width: 1600, height: 1200 });

  await generatePdf(
    page,
    `http://localhost:${PORT}`,
    "public/resume_thomas-lichtenecker.pdf",
  );
  await generatePdf(
    page,
    `http://localhost:${PORT}/de`,
    "public/lebenslauf_thomas-lichtenecker.pdf",
  );

  return browser.close();
};

main();
