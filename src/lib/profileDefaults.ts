import type { EducationEntry, ExperienceEntry, Profile, ProjectEntry } from "@/types";

export const EMPTY_PROFILE: Profile = {
  name: "",
  title: "",
  location: "",
  email: "",
  phone: "",
  linkedin: "",
  github: "",
  website: "",
  summary: "",
  skills: {},
  experience: [],
  projects: [],
  education: [],
  certifications: [],
};

function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}

function strArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

function normalizeExperience(v: unknown): ExperienceEntry {
  const o = (v ?? {}) as Record<string, unknown>;
  return {
    company: str(o.company),
    title: str(o.title),
    location: str(o.location),
    startDate: str(o.startDate),
    endDate: str(o.endDate),
    bullets: strArray(o.bullets),
  };
}

function normalizeProject(v: unknown): ProjectEntry {
  const o = (v ?? {}) as Record<string, unknown>;
  return {
    name: str(o.name),
    description: str(o.description),
    technologies: strArray(o.technologies),
    link: str(o.link),
  };
}

function normalizeEducation(v: unknown): EducationEntry {
  const o = (v ?? {}) as Record<string, unknown>;
  return {
    institution: str(o.institution),
    degree: str(o.degree),
    location: str(o.location),
    startDate: str(o.startDate),
    endDate: str(o.endDate),
  };
}

function normalizeSkills(v: unknown): Record<string, string[]> {
  if (!v || typeof v !== "object") return {};
  const result: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(v as Record<string, unknown>)) {
    const items = strArray(value);
    if (key.trim() && items.length) result[key.trim()] = items;
  }
  return result;
}

export function normalizeProfile(input: unknown): Profile {
  if (!input || typeof input !== "object") return { ...EMPTY_PROFILE };
  const o = input as Record<string, unknown>;
  return {
    name: str(o.name),
    title: str(o.title),
    location: str(o.location),
    email: str(o.email),
    phone: str(o.phone),
    linkedin: str(o.linkedin),
    github: str(o.github),
    website: str(o.website),
    summary: str(o.summary),
    skills: normalizeSkills(o.skills),
    experience: Array.isArray(o.experience) ? o.experience.map(normalizeExperience) : [],
    projects: Array.isArray(o.projects) ? o.projects.map(normalizeProject) : [],
    education: Array.isArray(o.education) ? o.education.map(normalizeEducation) : [],
    certifications: strArray(o.certifications),
  };
}
