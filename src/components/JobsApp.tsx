"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Job } from "@/types";
import JobCard from "@/components/JobCard";
import AddJobModal from "@/components/AddJobModal";
import GeneratePanel from "@/components/GeneratePanel";

export default function JobsApp() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [claudeCliAvailable, setClaudeCliAvailable] = useState<boolean | null>(null);
  const [profileReady, setProfileReady] = useState<boolean | null>(null);
  const [generateJob, setGenerateJob] = useState<Job | null>(null);

  function loadJobs() {
    setLoading(true);
    setLoadError(null);
    fetch("/api/jobs")
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed to load jobs (HTTP ${res.status})`);
        return res.json() as Promise<Job[]>;
      })
      .then((data) => setJobs(data))
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to load jobs."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadJobs();
    fetch("/api/config")
      .then((res) => res.json())
      .then((data: { claudeCliAvailable: boolean }) => setClaudeCliAvailable(data.claudeCliAvailable))
      .catch(() => setClaudeCliAvailable(null));
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data: { exists: boolean; profile: { name: string } }) =>
        setProfileReady(data.exists && data.profile.name.trim().length > 0),
      )
      .catch(() => setProfileReady(null));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter((job) =>
      [job.company, job.roleTitle, job.location].some((field) =>
        field.toLowerCase().includes(q),
      ),
    );
  }, [jobs, search]);

  function handleCreated(job: Job) {
    setJobs((prev) => [job, ...prev]);
    setShowAdd(false);
  }

  async function toggleStatus(job: Job) {
    const nextStatus = job.status === "applied" ? "not_applied" : "applied";
    const res = await fetch(`/api/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setJobs((prev) => prev.map((j) => (j.id === job.id ? updated : j)));
    }
  }

  async function deleteJob(job: Job) {
    if (!confirm(`Delete "${job.roleTitle} @ ${job.company}"?`)) return;
    const res = await fetch(`/api/jobs/${job.id}`, { method: "DELETE" });
    if (res.ok) {
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
    }
  }

  return (
    <div className="container">
      <h1>Job Tracker</h1>
      <p className="subtitle">Track applications and generate tailored materials with Claude Code.</p>

      {claudeCliAvailable === false && (
        <div className="callout-bar">
          The <code>claude</code> CLI wasn&apos;t found on this machine&apos;s PATH. Generation
          will fail until Claude Code is installed and available from a terminal.
        </div>
      )}

      {profileReady === false && (
        <div className="callout-bar">
          No profile set up yet. <Link href="/profile">Upload your CV or fill in your profile</Link> before generating tailored documents.
        </div>
      )}

      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Search by company, role, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          + Add job
        </button>
        <Link href="/profile" className="btn">
          Profile
        </Link>
      </div>

      {loading ? (
        <p className="spinner-text">Loading...</p>
      ) : loadError ? (
        <div className="empty-state">
          <p className="error-text" style={{ marginBottom: 12 }}>
            {loadError}
          </p>
          <button className="btn" onClick={loadJobs}>
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          {jobs.length === 0
            ? "No jobs yet. Click \"+ Add job\" to track your first application."
            : "No jobs match your search."}
        </div>
      ) : (
        <div className="job-list">
          {filtered.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onToggleStatus={toggleStatus}
              onDelete={deleteJob}
              onGenerate={setGenerateJob}
            />
          ))}
        </div>
      )}

      {showAdd && <AddJobModal onClose={() => setShowAdd(false)} onCreated={handleCreated} />}
      {generateJob && (
        <GeneratePanel job={generateJob} onClose={() => setGenerateJob(null)} />
      )}
    </div>
  );
}
