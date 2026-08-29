import { NextRequest, NextResponse } from "next/server";
import { deleteJob, getJob, updateJobStatus } from "@/lib/jobStore";
import { loadExistingOutputs } from "@/lib/outputStore";
import { jobFolderName } from "@/lib/jobFolder";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const job = getJob(id);
  if (!job) return NextResponse.json({ error: "Job not found." }, { status: 404 });
  const outputs = loadExistingOutputs(jobFolderName(job));
  return NextResponse.json({ ...job, outputs });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await req.json();
  if (body.status !== "applied" && body.status !== "not_applied") {
    return NextResponse.json(
      { error: "status must be 'applied' or 'not_applied'." },
      { status: 400 },
    );
  }
  const job = updateJobStatus(id, body.status);
  if (!job) return NextResponse.json({ error: "Job not found." }, { status: 404 });
  return NextResponse.json(job);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const ok = deleteJob(id);
  if (!ok) return NextResponse.json({ error: "Job not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
