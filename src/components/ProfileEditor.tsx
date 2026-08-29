"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { EducationEntry, ExperienceEntry, Profile, ProjectEntry } from "@/types";
import { EMPTY_PROFILE } from "@/lib/profileDefaults";

function skillsToText(skills: Record<string, string[]>): string {
  return Object.entries(skills)
    .map(([cat, items]) => `${cat}: ${items.join(", ")}`)
    .join("\n");
}

function textToSkills(text: string): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const line of text.split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const cat = line.slice(0, idx).trim();
    const items = line
      .slice(idx + 1)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (cat && items.length) result[cat] = items;
  }
  return result;
}

const EMPTY_EXPERIENCE: ExperienceEntry = {
  company: "",
  title: "",
  location: "",
  startDate: "",
  endDate: "",
  bullets: [],
};

const EMPTY_PROJECT: ProjectEntry = { name: "", description: "", technologies: [], link: "" };

const EMPTY_EDUCATION: EducationEntry = {
  institution: "",
  degree: "",
  location: "",
  startDate: "",
  endDate: "",
};

export default function ProfileEditor() {
  const [profile, setProfile] = useState<Profile>(EMPTY_PROFILE);
  const [skillsText, setSkillsText] = useState("");
  const [certText, setCertText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data: { profile: Profile }) => {
        setProfile(data.profile);
        setSkillsText(skillsToText(data.profile.skills));
        setCertText(data.profile.certifications.join("\n"));
      })
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    setUploadNotice(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/profile/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed.");
      const parsed: Profile = data.profile;
      setProfile(parsed);
      setSkillsText(skillsToText(parsed.skills));
      setCertText(parsed.certifications.join("\n"));
      setUploadNotice("Extracted from your CV. Review the fields below, then Save.");
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSave() {
    setSaving(true);
    setSaveMessage(null);
    try {
      const payload: Profile = {
        ...profile,
        skills: textToSkills(skillsText),
        certifications: certText.split("\n").map((s) => s.trim()).filter(Boolean),
        experience: profile.experience.map((exp) => ({
          ...exp,
          bullets: exp.bullets.map((b) => b.trim()).filter(Boolean),
        })),
        projects: profile.projects.map((p) => ({
          ...p,
          technologies: p.technologies.map((t) => t.trim()).filter(Boolean),
        })),
      };
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed.");
      setProfile(data.profile);
      setSaveMessage("Saved.");
      setTimeout(() => setSaveMessage(null), 2000);
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  // --- experience ---
  function addExperience() {
    update("experience", [...profile.experience, { ...EMPTY_EXPERIENCE }]);
  }
  function updateExperience(i: number, patch: Partial<ExperienceEntry>) {
    update(
      "experience",
      profile.experience.map((e, idx) => (idx === i ? { ...e, ...patch } : e)),
    );
  }
  function removeExperience(i: number) {
    update("experience", profile.experience.filter((_, idx) => idx !== i));
  }

  // --- projects ---
  function addProject() {
    update("projects", [...profile.projects, { ...EMPTY_PROJECT }]);
  }
  function updateProject(i: number, patch: Partial<ProjectEntry>) {
    update(
      "projects",
      profile.projects.map((p, idx) => (idx === i ? { ...p, ...patch } : p)),
    );
  }
  function removeProject(i: number) {
    update("projects", profile.projects.filter((_, idx) => idx !== i));
  }

  // --- education ---
  function addEducation() {
    update("education", [...profile.education, { ...EMPTY_EDUCATION }]);
  }
  function updateEducation(i: number, patch: Partial<EducationEntry>) {
    update(
      "education",
      profile.education.map((ed, idx) => (idx === i ? { ...ed, ...patch } : ed)),
    );
  }
  function removeEducation(i: number) {
    update("education", profile.education.filter((_, idx) => idx !== i));
  }

  if (loading) {
    return (
      <div className="container">
        <p className="spinner-text">Loading...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <Link href="/" className="back-link">
        ← Back to jobs
      </Link>
      <h1>Profile</h1>
      <p className="subtitle">
        This is the single source of truth for every generated document — nothing outside it is
        ever used as a fact.
      </p>

      <div className="panel">
        <h2 className="panel-title">Upload your CV</h2>
        <p className="panel-hint">
          Already have a CV? Upload it (PDF, DOCX, TXT, or MD) and Claude Code will extract your
          info into the form below for you to review before saving.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md"
          onChange={handleUpload}
          disabled={uploading}
        />
        {uploading && <p className="spinner-text">Reading and extracting your CV...</p>}
        {uploadError && <p className="error-text">{uploadError}</p>}
        {uploadNotice && <p className="notice-text">{uploadNotice}</p>}
        <p className="panel-hint" style={{ marginTop: 10 }}>
          No CV yet? No problem — just fill in the form below from scratch. It's the standard
          way to build your profile either way.
        </p>
      </div>

      <div className="panel">
        <h2 className="panel-title">Basic info</h2>
        <div className="field-row">
          <div className="field">
            <label>Full name</label>
            <input value={profile.name} onChange={(e) => update("name", e.target.value)} />
          </div>
          <div className="field">
            <label>Title</label>
            <input value={profile.title} onChange={(e) => update("title", e.target.value)} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Location</label>
            <input value={profile.location} onChange={(e) => update("location", e.target.value)} />
          </div>
          <div className="field">
            <label>Email</label>
            <input value={profile.email} onChange={(e) => update("email", e.target.value)} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>Phone</label>
            <input value={profile.phone} onChange={(e) => update("phone", e.target.value)} />
          </div>
          <div className="field">
            <label>LinkedIn URL</label>
            <input value={profile.linkedin} onChange={(e) => update("linkedin", e.target.value)} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>GitHub URL</label>
            <input value={profile.github} onChange={(e) => update("github", e.target.value)} />
          </div>
          <div className="field">
            <label>Website</label>
            <input value={profile.website} onChange={(e) => update("website", e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label>Summary</label>
          <textarea
            rows={3}
            value={profile.summary}
            onChange={(e) => update("summary", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Skills (one category per line: category: item, item, item)</label>
          <textarea
            rows={4}
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder={"languages: TypeScript, Python\nframeworks: React, Node.js"}
          />
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Experience</h2>
        {profile.experience.map((exp, i) => (
          <div className="entry-card" key={i}>
            <div className="field-row">
              <div className="field">
                <label>Company</label>
                <input value={exp.company} onChange={(e) => updateExperience(i, { company: e.target.value })} />
              </div>
              <div className="field">
                <label>Title</label>
                <input value={exp.title} onChange={(e) => updateExperience(i, { title: e.target.value })} />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Location</label>
                <input value={exp.location} onChange={(e) => updateExperience(i, { location: e.target.value })} />
              </div>
              <div className="field">
                <label>Start (YYYY-MM)</label>
                <input value={exp.startDate} onChange={(e) => updateExperience(i, { startDate: e.target.value })} />
              </div>
              <div className="field">
                <label>End (or "Present")</label>
                <input value={exp.endDate} onChange={(e) => updateExperience(i, { endDate: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>Bullets (one per line)</label>
              <textarea
                rows={3}
                value={exp.bullets.join("\n")}
                onChange={(e) => updateExperience(i, { bullets: e.target.value.split("\n") })}
              />
            </div>
            <button type="button" className="btn btn-small btn-danger" onClick={() => removeExperience(i)}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="btn" onClick={addExperience}>
          + Add experience
        </button>
      </div>

      <div className="panel">
        <h2 className="panel-title">Projects</h2>
        {profile.projects.map((proj, i) => (
          <div className="entry-card" key={i}>
            <div className="field-row">
              <div className="field">
                <label>Name</label>
                <input value={proj.name} onChange={(e) => updateProject(i, { name: e.target.value })} />
              </div>
              <div className="field">
                <label>Link</label>
                <input value={proj.link} onChange={(e) => updateProject(i, { link: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>Description</label>
              <input value={proj.description} onChange={(e) => updateProject(i, { description: e.target.value })} />
            </div>
            <div className="field">
              <label>Technologies (comma separated)</label>
              <input
                value={proj.technologies.join(", ")}
                onChange={(e) => updateProject(i, { technologies: e.target.value.split(",") })}
              />
            </div>
            <button type="button" className="btn btn-small btn-danger" onClick={() => removeProject(i)}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="btn" onClick={addProject}>
          + Add project
        </button>
      </div>

      <div className="panel">
        <h2 className="panel-title">Education</h2>
        {profile.education.map((ed, i) => (
          <div className="entry-card" key={i}>
            <div className="field-row">
              <div className="field">
                <label>Institution</label>
                <input value={ed.institution} onChange={(e) => updateEducation(i, { institution: e.target.value })} />
              </div>
              <div className="field">
                <label>Degree</label>
                <input value={ed.degree} onChange={(e) => updateEducation(i, { degree: e.target.value })} />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Location</label>
                <input value={ed.location} onChange={(e) => updateEducation(i, { location: e.target.value })} />
              </div>
              <div className="field">
                <label>Start</label>
                <input value={ed.startDate} onChange={(e) => updateEducation(i, { startDate: e.target.value })} />
              </div>
              <div className="field">
                <label>End</label>
                <input value={ed.endDate} onChange={(e) => updateEducation(i, { endDate: e.target.value })} />
              </div>
            </div>
            <button type="button" className="btn btn-small btn-danger" onClick={() => removeEducation(i)}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="btn" onClick={addEducation}>
          + Add education
        </button>
      </div>

      <div className="panel">
        <h2 className="panel-title">Certifications</h2>
        <div className="field">
          <label>One per line</label>
          <textarea rows={3} value={certText} onChange={(e) => setCertText(e.target.value)} />
        </div>
      </div>

      <div className="save-bar">
        {saveMessage && <span className="save-message">{saveMessage}</span>}
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save profile"}
        </button>
      </div>
    </div>
  );
}
