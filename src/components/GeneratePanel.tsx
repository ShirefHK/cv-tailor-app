"use client";

import { useState } from "react";
import type { DocType, Job } from "@/types";
import { DOC_TYPES, DOC_TYPE_LABELS } from "@/types";

export default function GeneratePanel({
  job,
  onClose,
}: {
  job: Job;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState<Set<DocType>>(new Set(["cv"]));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Partial<Record<DocType, string>>>({});
  const [genErrors, setGenErrors] = useState<Partial<Record<DocType, string>>>({});

  function toggle(docType: DocType) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(docType)) next.delete(docType);
      else next.add(docType);
      return next;
    });
  }

  async function handleGenerate() {
    if (selected.size === 0) {
      setError("Select at least one document to generate.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs/${job.id}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ types: Array.from(selected) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed.");
      setResults((prev) => ({ ...prev, ...data.results }));
      setGenErrors(data.errors ?? {});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setLoading(false);
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard unavailable, ignore
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
        <h2>
          Generate for {job.roleTitle} @ {job.company}
        </h2>

        <div className="checkbox-list">
          {DOC_TYPES.map((docType) => (
            <label className="checkbox-row" key={docType}>
              <input
                type="checkbox"
                checked={selected.has(docType)}
                onChange={() => toggle(docType)}
              />
              {DOC_TYPE_LABELS[docType]}
            </label>
          ))}
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="modal-actions" style={{ marginTop: 0, marginBottom: 20 }}>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? "Generating..." : "Generate selected"}
          </button>
        </div>

        {loading && <p className="spinner-text">Running claude -p — this can take a moment...</p>}

        {DOC_TYPES.filter((t) => results[t] || genErrors[t]).map((docType) => (
          <div className="result-block" key={docType}>
            <div className="result-block-header">
              <span>{DOC_TYPE_LABELS[docType]}</span>
              {results[docType] && (
                <button
                  type="button"
                  className="btn btn-small"
                  onClick={() => copy(results[docType]!)}
                >
                  Copy
                </button>
              )}
            </div>
            {results[docType] ? (
              <pre>{results[docType]}</pre>
            ) : (
              <p className="error-text" style={{ padding: 12, margin: 0 }}>
                {genErrors[docType]}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
