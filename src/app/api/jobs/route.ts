import { NextRequest, NextResponse } from "next/server";
import { createJob, listJobs } from "@/lib/jobStore";
import type { NewJobInput } from "@/types";

export async function GET() {
  return NextResponse.json(listJobs());
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const company = String(body.company ?? "").trim();
  const roleTitle = String(body.roleTitle ?? "").trim();
  const jobDescription = String(body.jobDescription ?? "").trim();

  if (!company || !roleTitle || !jobDescription) {
    return NextResponse.json(
      { error: "company, roleTitle, and jobDescription are required." },
      { status: 400 },
    );
  }

  const input: NewJobInput = {
    company,
    roleTitle,
    location: String(body.location ?? "").trim(),
    url: body.url ? String(body.url).trim() : undefined,
    jobDescription,
    notes: body.notes ? String(body.notes).trim() : undefined,
  };

  const job = createJob(input);
  return NextResponse.json(job, { status: 201 });
}
