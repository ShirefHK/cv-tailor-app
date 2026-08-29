import { spawn } from "node:child_process";

interface ClaudeCodeResult {
  result?: string;
  is_error?: boolean;
  subtype?: string;
}

const TIMEOUT_MS = 180_000;

export async function generateMarkdown(system: string, userPrompt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      "claude",
      [
        "-p",
        "--safe-mode",
        "--system-prompt",
        system,
        "--output-format",
        "json",
        "--tools",
        "",
        "--no-session-persistence",
      ],
      { stdio: ["pipe", "pipe", "pipe"] },
    );

    let stdout = "";
    let stderr = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill();
      reject(new Error(`claude CLI timed out after ${TIMEOUT_MS / 1000}s.`));
    }, TIMEOUT_MS);

    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));

    child.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        reject(new Error("The 'claude' CLI was not found on PATH. Install Claude Code and make sure it's on PATH."));
      } else {
        reject(new Error(`Failed to launch claude CLI: ${err.message}`));
      }
    });

    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);

      let parsed: ClaudeCodeResult | null = null;
      try {
        parsed = JSON.parse(stdout);
      } catch {
        // fall through - handled below
      }

      if (!parsed) {
        reject(
          new Error(
            stderr.trim() ||
              `claude CLI exited with code ${code} and produced no parseable output.`,
          ),
        );
        return;
      }

      if (parsed.is_error) {
        reject(new Error(parsed.result || `Claude Code reported an error (${parsed.subtype ?? "unknown"}).`));
        return;
      }

      if (!parsed.result?.trim()) {
        reject(new Error("Claude Code returned no content."));
        return;
      }

      resolve(parsed.result.trim());
    });

    child.stdin.write(userPrompt);
    child.stdin.end();
  });
}
