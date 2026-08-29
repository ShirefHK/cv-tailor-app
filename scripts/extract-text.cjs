#!/usr/bin/env node
"use strict";

// Runs outside the Next.js/Turbopack bundle on purpose: pdf-parse's vendored
// legacy pdf.js UMD build breaks in unpredictable ways when bundled by Turbopack
// (it works fine loaded normally by plain Node, which is exactly what this script is).

const fs = require("fs");
const path = require("path");

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    throw new Error("Usage: extract-text.cjs <file-path>");
  }
  const ext = path.extname(filePath).slice(1).toLowerCase();
  const buffer = fs.readFileSync(filePath);

  let text = "";
  if (ext === "pdf") {
    const pdfParse = require("pdf-parse");
    const result = await pdfParse(buffer);
    text = result.text;
  } else if (ext === "docx") {
    const mammoth = require("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    text = result.value;
  } else {
    throw new Error(`Unsupported extension: .${ext}`);
  }

  process.stdout.write(JSON.stringify({ text }));
}

main().catch((err) => {
  process.stderr.write(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
