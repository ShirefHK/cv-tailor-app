import { NextRequest, NextResponse } from "next/server";
import { loadProfile, profileExists, saveProfile } from "@/lib/profileStore";
import { EMPTY_PROFILE, normalizeProfile } from "@/lib/profileDefaults";

export async function GET() {
  const exists = profileExists();
  const profile = exists ? loadProfile() : EMPTY_PROFILE;
  return NextResponse.json({ profile, exists });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const profile = normalizeProfile(body);
  saveProfile(profile);
  return NextResponse.json({ profile });
}
