import { readFile } from "node:fs/promises";
import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";

for (const path of [
  "public/resume_thomas-lichtenecker.pdf",
  "public/lebenslauf_thomas-lichtenecker.pdf",
]) {
  test(`${path} contains four pages`, async () => {
    const bytes = await readFile(path);
    const document = await PDFDocument.load(bytes);
    assert.equal(document.getPageCount(), 4);
  });
}
