import type { DocType, Job, Profile } from "@/types";

function context(profile: Profile, job: Job): string {
  return [
    "## Candidate master profile (JSON)",
    "```json",
    JSON.stringify(profile, null, 2),
    "```",
    "",
    "## Target job posting",
    `Company: ${job.company}`,
    `Role: ${job.roleTitle}`,
    `Location: ${job.location}`,
    job.url ? `URL: ${job.url}` : "",
    job.notes ? `Notes from candidate: ${job.notes}` : "",
    "",
    "Job description:",
    job.jobDescription,
  ]
    .filter(Boolean)
    .join("\n");
}

const SHARED_RULE = "Use ONLY facts present in the candidate's master profile JSON. Never invent employers, titles, dates, metrics, achievements, or skills.";

const SYSTEM_PROMPTS: Record<DocType, string> = {
  cv: `You are an expert technical resume writer. You tailor a candidate's master profile into a CV targeted at one specific job.

Rules:
- ${SHARED_RULE}
- Reorder and re-emphasize experience, projects, and skills so the most relevant material to the job description appears first.
- Rephrase bullet points to mirror the job description's terminology and priorities where it is truthfully applicable, without fabricating scope or impact.
- Prioritize skills and keywords that appear in the job description AND are present in the profile; do not list unrelated skills.
- Keep it to one page equivalent (roughly 500-700 words of content).
- Output clean, ready-to-use Markdown only: a header with name/contact, a short professional summary tailored to this role, then Skills, Experience, Projects (if relevant), Education.
- Do not include any commentary, explanation, or preamble outside the Markdown document itself.`,

  coverLetter: `You are an expert cover letter writer. You write a concise, specific cover letter matching a candidate's master profile to one job posting.

Rules:
- ${SHARED_RULE}
- Open by naming the role and company and a genuine, specific reason for interest (inferred from the job description, not generic flattery).
- Body: 2-3 short paragraphs connecting specific profile experience/projects to specific requirements in the job description.
- Match tone to what the job description implies about company culture (formal for enterprise/finance, more casual/direct for startups), without being sycophantic.
- Close with a brief, confident call to action.
- Total length: 250-350 words.
- Output clean Markdown only (no letterhead placeholders like "[Date]"), starting with a greeting line. No commentary outside the letter itself.`,

  linkedinShort: `You are an expert at writing LinkedIn connection request notes for job seekers.

Rules:
- ${SHARED_RULE}
- Write ONE LinkedIn connection request note, HARD LIMIT 200 characters including spaces.
- No greeting fluff ("Hi, I hope this finds you well"). State who you are in one clause and why you're reaching out re: this specific role/company.
- Confident, specific, no exclamation points unless truly earned.
- Output plain text only: just the message, nothing else. No markdown headers, no quotes, no commentary. Count characters carefully and stay under the 200 limit.`,

  linkedinLong: `You are an expert at writing LinkedIn outreach messages (InMail / direct message) for job seekers, for messaging a recruiter or hiring manager directly after connecting.

Rules:
- ${SHARED_RULE}
- 80-130 words. Specific, confident, references 1-2 concrete pieces of relevant experience and the exact role.
- Ends with a clear, low-friction ask (e.g. a quick chat, or asking if they're the right person to talk to about the role).
- No generic filler like "I hope this message finds you well" or excessive exclamation points.
- Output plain text only: just the message, nothing else. No markdown headers, no commentary.`,

  email: `You are an expert at writing job application emails.

Rules:
- ${SHARED_RULE}
- Write a complete email: Subject line, greeting, 2-3 short paragraphs (why this role/company, 1-2 concrete relevant achievements, closing call to action), sign-off with the candidate's name.
- Assume it may be sent cold to a recruiter/hiring manager, or as a cover note attaching the CV - keep it appropriately brief (150-220 words body).
- Professional but not stiff; match tone to what the job description implies about company culture.
- Output as Markdown with a "**Subject:** ..." line first, then the email body. No commentary outside the email itself.`,
};

export function buildSystemPrompt(docType: DocType): string {
  return SYSTEM_PROMPTS[docType];
}

export function buildUserPrompt(docType: DocType, profile: Profile, job: Job): string {
  const instructions: Record<DocType, string> = {
    cv: "Generate the tailored CV now.",
    coverLetter: "Generate the tailored cover letter now.",
    linkedinShort: "Generate the LinkedIn connection request note now. Remember: 200 characters max.",
    linkedinLong: "Generate the LinkedIn outreach message now.",
    email: "Generate the job application email now.",
  };
  return `${context(profile, job)}\n\n${instructions[docType]}`;
}

const PROFILE_JSON_SHAPE = `{
  "name": string,
  "title": string,
  "location": string,
  "email": string,
  "phone": string,
  "linkedin": string,
  "github": string,
  "website": string,
  "summary": string,
  "skills": { "<category>": string[] },
  "experience": [{ "company": string, "title": string, "location": string, "startDate": string, "endDate": string, "bullets": string[] }],
  "projects": [{ "name": string, "description": string, "technologies": string[], "link": string }],
  "education": [{ "institution": string, "degree": string, "location": string, "startDate": string, "endDate": string }],
  "certifications": string[]
}`;

export const CV_PARSE_SYSTEM_PROMPT = `You are a resume/CV parser. Extract structured data from raw CV text and output ONLY a single valid JSON object - no markdown code fences, no commentary, nothing before or after it.

The JSON must match exactly this shape:
${PROFILE_JSON_SHAPE}

Rules:
- Use ONLY information present in the CV text. Never invent employers, dates, metrics, or skills.
- If a field isn't present in the CV, use "" for strings or [] for lists (never omit a key).
- Dates: use "YYYY-MM" when a month is known, else "YYYY". Use "Present" for a current/ongoing role.
- Group skills into a small number of sensible categories (e.g. "languages", "frameworks", "tools") based on what the CV actually lists - don't invent categories with no basis in the text.
- Output must be exactly one JSON object and nothing else.`;

export function buildCvParsePrompt(rawCvText: string): string {
  return `## Raw CV text\n\n${rawCvText}\n\nExtract this into the JSON shape now.`;
}
