"use client";

import type { Job } from "@/types";

export default function JobCard({
  job,
  onToggleStatus,
  onDelete,
  onGenerate,
}: {
  job: Job;
  onToggleStatus: (job: Job) => void;
  onDelete: (job: Job) => void;
  onGenerate: (job: Job) => void;
}) {
  const applied = job.status === "applied";
  const created = new Date(job.createdAt).toLocaleDateString();

  return (
    <div className="job-card">
      <div className="job-card-top">
        <div>
          <div className="job-title">
            {job.roleTitle} <span className="job-company">@ {job.company}</span>
          </div>
          <div className="job-meta">
            {[job.location, `added ${created}`].filter(Boolean).join(" · ")}
            {job.url && (
              <>
                {" · "}
                <a href={job.url} target="_blank" rel="noreferrer">
                  posting link
                </a>
              </>
            )}
          </div>
        </div>
        <span className={`badge ${applied ? "badge-applied" : "badge-not-applied"}`}>
          {applied ? "Applied" : "Not applied"}
        </span>
      </div>

      <div className="job-actions">
        {!applied && (
          <button className="btn btn-small btn-primary" onClick={() => onGenerate(job)}>
            Generate
          </button>
        )}
        <button className="btn btn-small" onClick={() => onToggleStatus(job)}>
          Mark {applied ? "not applied" : "applied"}
        </button>
        <button className="btn btn-small btn-danger" onClick={() => onDelete(job)}>
          Delete
        </button>
      </div>
    </div>
  );
}
