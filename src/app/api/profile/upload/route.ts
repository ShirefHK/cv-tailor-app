import { NextRequest, NextResponse } from "next/server";
import { extractTextFromFile } from "@/lib/extractText";
import { generateMarkdown } from "@/lib/claude";
import { CV_PARSE_SYSTEM_PROMPT, buildCvParsePrompt } from "@/lib/prompts";
import { parseJsonLoose } from "@/lib/json";
import { normalizeProfile } from "@/lib/profileDefaults";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  let rawText: string;
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    rawText = await extractTextFromFile(file.name, buffer);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not read the uploaded file." },
      { status: 400 },
    );
  }

  if (!rawText.trim() || rawText.trim().length < 40) {
    return NextResponse.json(
      { error: "Could not extract readable text from this file." },
      { status: 400 },
    );
  }

  try {
    const raw = await generateMarkdown(CV_PARSE_SYSTEM_PROMPT, buildCvParsePrompt(rawText));
    const parsed = parseJsonLoose(raw);
    const profile = normalizeProfile(parsed);
    return NextResponse.json({ profile });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not parse your CV: ${err.message}`
            : "Could not parse your CV.",
      },
      { status: 500 },
    );
  }
}
