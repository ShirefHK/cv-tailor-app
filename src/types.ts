export interface ExperienceEntry {
  company: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface ProjectEntry {
  name: string;
  description: string;
  technologies: string[];
  link?: string;
}

export interface EducationEntry {
  institution: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
}

export interface Profile {
  name: string;
  title: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github?: string;
  website?: string;
  summary: string;
  skills: Record<string, string[]>;
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  education: EducationEntry[];
  certifications: string[];
}

export type JobStatus = "not_applied" | "applied";

export interface Job {
  id: string;
  company: string;
  roleTitle: string;
  location: string;
  url?: string;
  jobDescription: string;
  notes?: string;
  status: JobStatus;
  createdAt: string;
}

export type NewJobInput = Omit<Job, "id" | "status" | "createdAt">;

export const DOC_TYPES = [
  "cv",
  "coverLetter",
  "linkedinShort",
  "linkedinLong",
  "email",
] as const;

export type DocType = (typeof DOC_TYPES)[number];

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  cv: "Tailor CV",
  coverLetter: "Cover letter",
  linkedinShort: "LinkedIn connection message (≤200 chars)",
  linkedinLong: "LinkedIn full message",
  email: "Email",
};

export const DOC_TYPE_FILENAMES: Record<DocType, string> = {
  cv: "cv.md",
  coverLetter: "cover-letter.md",
  linkedinShort: "linkedin-connect.md",
  linkedinLong: "linkedin-message.md",
  email: "email.md",
};
