import fs from "node:fs";
import path from "node:path";
import type { DocType } from "@/types";
import { DOC_TYPE_FILENAMES } from "@/types";

const OUTPUT_DIR = path.join(process.cwd(), "output");

export function saveOutput(folderName: string, docType: DocType, content: string): string {
  const dir = path.join(OUTPUT_DIR, folderName);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, DOC_TYPE_FILENAMES[docType]);
  fs.writeFileSync(filePath, content + "\n");
  return filePath;
}

export function loadExistingOutputs(folderName: string): Partial<Record<DocType, string>> {
  const dir = path.join(OUTPUT_DIR, folderName);
  const result: Partial<Record<DocType, string>> = {};
  if (!fs.existsSync(dir)) return result;
  for (const [docType, filename] of Object.entries(DOC_TYPE_FILENAMES) as [DocType, string][]) {
    const filePath = path.join(dir, filename);
    if (fs.existsSync(filePath)) {
      result[docType] = fs.readFileSync(filePath, "utf-8").trim();
    }
  }
  return result;
}
