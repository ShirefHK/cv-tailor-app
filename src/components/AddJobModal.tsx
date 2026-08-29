"use client";

import { useState } from "react";
import type { Job, NewJobInput } from "@/types";

export default function AddJobModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (job: Job) => void;
}) {
  const [form, setForm] = useState<NewJobInput>({
    company: "",
    roleTitle: "",
    location: "",
    url: "",
    jobDescription: "",
    notes: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update<K extends keyof NewJobInput>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.company.trim() || !form.roleTitle.trim() || !form.jobDescription.trim()) {
      setError("Company, role title, and job description are required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save job.");
      onCreated(data as Job);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save job.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Add job</h2>
        <form onSubmit={handleSubmit}>
          <div className="field-row">
            <div className="field">
              <label htmlFor="company">Company *</label>
              <input
                id="company"
                value={form.company}
                onChange={(e) => update("company", e.target.value)}
                autoFocus
              />
            </div>
            <div className="field">
              <label htmlFor="roleTitle">Role title *</label>
              <input
                id="roleTitle"
                value={form.roleTitle}
                onChange={(e) => update("roleTitle", e.target.value)}
              />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="location">Location</label>
              <input
                id="location"
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="url">Job posting URL</label>
              <input
                id="url"
                value={form.url}
                onChange={(e) => update("url", e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="jobDescription">Job description *</label>
            <textarea
              id="jobDescription"
              value={form.jobDescription}
              onChange={(e) => update("jobDescription", e.target.value)}
              rows={8}
              placeholder="Paste the full job posting text here"
            />
          </div>
          <div className="field">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              rows={2}
              placeholder="Optional: referral contact, angle to emphasize, etc."
            />
          </div>
          {error && <p className="error-text">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
