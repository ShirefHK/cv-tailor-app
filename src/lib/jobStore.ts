import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Job, JobStatus, NewJobInput } from "@/types";

const JOBS_DIR = path.join(process.cwd(), "data", "jobs");

function ensureDir() {
  fs.mkdirSync(JOBS_DIR, { recursive: true });
}

function jobPath(id: string): string {
  return path.join(JOBS_DIR, `${id}.json`);
}

export function listJobs(): Job[] {
  ensureDir();
  return fs
    .readdirSync(JOBS_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(JOBS_DIR, f), "utf-8")) as Job)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getJob(id: string): Job | null {
  const p = jobPath(id);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

export function createJob(input: NewJobInput): Job {
  ensureDir();
  const job: Job = {
    id: randomUUID(),
    ...input,
    status: "not_applied",
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(jobPath(job.id), JSON.stringify(job, null, 2));
  return job;
}

export function updateJobStatus(id: string, status: JobStatus): Job | null {
  const job = getJob(id);
  if (!job) return null;
  job.status = status;
  fs.writeFileSync(jobPath(id), JSON.stringify(job, null, 2));
  return job;
}

export function deleteJob(id: string): boolean {
  const p = jobPath(id);
  if (!fs.existsSync(p)) return false;
  fs.unlinkSync(p);
  return true;
}
