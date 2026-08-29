import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const EXTRACT_SCRIPT = path.join(process.cwd(), "scripts", "extract-text.cjs");

function runExtractScript(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [EXTRACT_SCRIPT, filePath], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr.trim() || `Text extraction failed (exit code ${code}).`));
        return;
      }
      try {
        const parsed = JSON.parse(stdout) as { text?: string };
        resolve(parsed.text ?? "");
      } catch {
        reject(new Error("Could not parse text-extraction output."));
      }
    });
  });
}

export async function extractTextFromFile(filename: string, buffer: Buffer): Promise<string> {
  const ext = filename.toLowerCase().split(".").pop() ?? "";

  if (ext === "txt" || ext === "md") {
    return buffer.toString("utf-8");
  }

  if (ext === "pdf" || ext === "docx") {
    const tmpPath = path.join(
      os.tmpdir(),
      `cv-upload-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`,
    );
    fs.writeFileSync(tmpPath, buffer);
    try {
      return await runExtractScript(tmpPath);
    } finally {
      fs.unlink(tmpPath, () => {});
    }
  }

  throw new Error(`Unsupported file type ".${ext}". Upload a PDF, DOCX, TXT, or MD file.`);
}
