import { NextResponse } from "next/server";
import { spawn } from "node:child_process";

function checkClaudeCli(): Promise<boolean> {
  return new Promise((resolve) => {
    const child = spawn("claude", ["--version"], { stdio: "ignore" });
    const timer = setTimeout(() => {
      child.kill();
      resolve(false);
    }, 5000);
    child.on("error", () => {
      clearTimeout(timer);
      resolve(false);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve(code === 0);
    });
  });
}

export async function GET() {
  const claudeCliAvailable = await checkClaudeCli();
  return NextResponse.json({ claudeCliAvailable });
}
