import fs from "node:fs";
import path from "node:path";
import type { Profile } from "@/types";

const PROFILE_PATH = path.join(process.cwd(), "data", "profile.json");

export function loadProfile(): Profile {
  if (!fs.existsSync(PROFILE_PATH)) {
    throw new Error(
      "Missing data/profile.json. Set up your profile first (upload a CV or fill in the form).",
    );
  }
  return JSON.parse(fs.readFileSync(PROFILE_PATH, "utf-8"));
}

export function profileExists(): boolean {
  return fs.existsSync(PROFILE_PATH);
}

export function saveProfile(profile: Profile): void {
  fs.mkdirSync(path.dirname(PROFILE_PATH), { recursive: true });
  fs.writeFileSync(PROFILE_PATH, JSON.stringify(profile, null, 2));
}
