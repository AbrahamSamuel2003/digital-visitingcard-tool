import { NextResponse } from "next/server";
import { getPublishedPublicProfile } from "@/lib/public-profile";
import { getPublicCardUrl } from "@/lib/qr";
import { buildVCard } from "@/lib/vcard";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ identifier: string }> }
) {
  const { identifier } = await params;
  const result = await getPublishedPublicProfile(identifier);

  if (result.status !== "ok") {
    return NextResponse.json({ error: "Profile unavailable" }, { status: 404 });
  }

  const p = result.data;
  const vcf = buildVCard({
    fullName: p.fullName,
    designation: p.designation,
    companyName: p.companyName,
    phone: p.phone,
    email: p.email,
    website: p.website ?? p.companyUrl,
    address: p.address,
    city: p.city,
    state: p.state,
    country: p.country,
    bio: p.bio,
    profileUrl: getPublicCardUrl(p.publicId),
  });

  const safeFilename = p.fullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return new NextResponse(vcf, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeFilename || "contact"}.vcf"`,
    },
  });
}

