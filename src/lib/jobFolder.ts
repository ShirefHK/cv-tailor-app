import type { Job } from "@/types";

function clean(s: string): string {
  return s
    .replace(/[\\/:*?"<>|]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 60);
}

export function jobFolderName(job: Job): string {
  const company = clean(job.company) || "Unknown Company";
  const role = clean(job.roleTitle) || "Role";
  return `${company} - ${role}`;
}
