import { NextRequest, NextResponse } from "next/server";
import { getJob } from "@/lib/jobStore";
import { loadProfile, profileExists } from "@/lib/profileStore";
import { saveOutput } from "@/lib/outputStore";
import { generateMarkdown } from "@/lib/claude";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/prompts";
import { jobFolderName } from "@/lib/jobFolder";
import { DOC_TYPES, type DocType } from "@/types";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const job = getJob(id);
  if (!job) return NextResponse.json({ error: "Job not found." }, { status: 404 });

  if (!profileExists()) {
    return NextResponse.json(
      { error: "No profile set up yet. Go to Profile and upload your CV or fill in the form first." },
      { status: 400 },
    );
  }

  const body = await req.json();
  const requested: unknown = body.types;
  if (!Array.isArray(requested) || requested.length === 0) {
    return NextResponse.json({ error: "types must be a non-empty array." }, { status: 400 });
  }

  const types = requested.filter((t): t is DocType => DOC_TYPES.includes(t));
  if (types.length === 0) {
    return NextResponse.json({ error: "No valid doc types provided." }, { status: 400 });
  }

  const profile = loadProfile();
  const folderName = jobFolderName(job);
  const results: Partial<Record<DocType, string>> = {};
  const errors: Partial<Record<DocType, string>> = {};

  for (const docType of types) {
    try {
      const content = await generateMarkdown(
        buildSystemPrompt(docType),
        buildUserPrompt(docType, profile, job),
      );
      saveOutput(folderName, docType, content);
      results[docType] = content;
    } catch (err) {
      errors[docType] = err instanceof Error ? err.message : String(err);
    }
  }

  return NextResponse.json({ results, errors });
}
