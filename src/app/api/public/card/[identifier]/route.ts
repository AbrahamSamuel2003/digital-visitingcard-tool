import { NextResponse } from "next/server";
import { getPublishedPublicProfile } from "@/lib/public-profile";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ identifier: string }> }
) {
  const { identifier } = await params;
  const result = await getPublishedPublicProfile(identifier);

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }
  if (result.status === "unavailable") {
    return NextResponse.json(
      { error: "This digital profile is currently unpublished" },
      { status: 403 }
    );
  }

  return NextResponse.json({ profile: result.data });
}

