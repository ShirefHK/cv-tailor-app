# Job Tracker + CV Tailor

Local web app: track job applications on a landing page, and for jobs you haven't applied to yet, generate a tailored CV, cover letter, LinkedIn messages, and application email using **Claude Code** — no separate API key needed.

## Setup

```bash
npm install
```

Edit `data/profile.json` with your real work history, skills, and achievements (`data/profile.example.json` is the tracked template — copy it first: `copy data\profile.example.json data\profile.json`).

### Requirements

- [Claude Code](https://claude.com/claude-code) installed and logged in (`claude` on your PATH — run `claude --version` to confirm), with an active Claude subscription or configured auth.
- No `ANTHROPIC_API_KEY` or `.env` file needed — generation shells out to `claude -p` and reuses whatever auth Claude Code already has (OAuth login or API key, either works), the same as running `claude` in a terminal.

## Run

```bash
npm run dev
```

Open http://localhost:3000

## How it works

- **Landing page** — lists every job you've added, with a search bar (filters by company/role/location) and an empty state when you have none yet.
- **+ Add job** — opens a form to save a job posting (company, role, location, URL, full job description, notes). Each job is saved as its own JSON file with a UUID in `data/jobs/<id>.json`.
- **Job status** — every job starts "Not applied". Toggle to "Applied" any time.
- **Generate** (only shown while a job is "Not applied") — opens a panel with 5 checkboxes:
  1. Tailor CV
  2. Cover letter
  3. LinkedIn connection message (≤200 characters)
  4. LinkedIn full outreach message
  5. Application email
  Select any combination and click "Generate selected" — each runs `claude -p` in a one-shot, tool-free session, constrained to only use facts from `data/profile.json` (never invents experience). Results show inline with a Copy button, and are also saved to `output/<jobId>/`.

## Data files

- `data/profile.json` — your master profile (gitignored)
- `data/jobs/<id>.json` — one file per tracked job
- `output/<id>/*.md` — generated documents per job, re-generated on each run

## Notes

- Generated content is a draft — the model is instructed not to fabricate facts, but always proofread before sending.
- Generation runs `claude -p --safe-mode --tools ""` per document — a stateless, tool-free, non-interactive session (see `src/lib/claude.ts`). Model/effort follow whatever your `claude` CLI is configured to use by default.
- If `claude` isn't on PATH, the landing page shows a banner and generation returns a clear error instead of failing silently.

## Usage guide page

`docs/index.html` is a standalone usage guide (setup, workflow) meant for
GitHub Pages. After pushing this repo to GitHub:

1. Go to **Settings → Pages**
2. Under **Build and deployment → Source**, pick **Deploy from a branch**
3. Branch: `main`, folder: **`/docs`** — Save

The guide will be live at `https://<your-username>.github.io/<repo-name>/` within a minute or
two.
