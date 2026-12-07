import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import {
  profileSchema,
  VISIBILITY_FIELDS,
} from "@/lib/validators/profile";

function buildVisibilityMap(
  rows: { fieldName: string; isVisible: boolean }[]
): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const field of VISIBILITY_FIELDS) {
    map[field] = true;
  }
  for (const row of rows) {
    map[row.fieldName] = row.isVisible;
  }
  return map;
}

export async function GET() {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await db.userProfile.findFirst({
    where: { userId: session.user.id },
    include: { visibility: true },
    orderBy: { createdAt: "asc" },
  });

  if (!profile) {
    return NextResponse.json({
      profile: null,
      visibility: buildVisibilityMap([]),
    });
  }

  return NextResponse.json({
    profile,
    visibility: buildVisibilityMap(profile.visibility),
  });
}

async function upsertProfileHandler(request: Request) {
  const session = await getServerSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
      { status: 400 }
    );
  }

  const { visibility, id, ...fields } = parsed.data;
  const cleanFields = {
    profileLabel: fields.profileLabel,
    fullName: fields.fullName,
    designation: fields.designation || null,
    companyName: fields.companyName || null,
    department: fields.department || null,
    profileImage: fields.profileImage || null,
    companyLogo: fields.companyLogo || null,
    phone: fields.phone || null,
    whatsapp: fields.whatsapp || null,
    email: fields.email || null,
    website: fields.website || null,
    companyUrl: fields.companyUrl || null,
    address: fields.address || null,
    city: fields.city || null,
    state: fields.state || null,
    country: fields.country || null,
    bio: fields.bio || null,
    linkedin: fields.linkedin || null,
    instagram: fields.instagram || null,
    facebook: fields.facebook || null,
    twitterX: fields.twitterX || null,
  };

  const existing = id
    ? await db.userProfile.findFirst({
        where: { id, userId: session.user.id },
      })
    : await db.userProfile.findFirst({
        where: { userId: session.user.id },
        orderBy: { createdAt: "asc" },
      });

  const saved = await db.$transaction(async (tx) => {
    const profile = existing
      ? await tx.userProfile.update({
          where: { id: existing.id },
          data: cleanFields,
        })
      : await tx.userProfile.create({
          data: {
            userId: session.user.id,
            ...cleanFields,
          },
        });

    if (visibility) {
      for (const fieldName of VISIBILITY_FIELDS) {
        if (typeof visibility[fieldName] === "boolean") {
          await tx.profileVisibility.upsert({
            where: {
              profileId_fieldName: {
                profileId: profile.id,
                fieldName,
              },
            },
            update: { isVisible: visibility[fieldName] },
            create: {
              profileId: profile.id,
              fieldName,
              isVisible: visibility[fieldName],
            },
          });
        }
      }
    }

    const updatedVisibility = await tx.profileVisibility.findMany({
      where: { profileId: profile.id },
    });

    return {
      profile,
      visibility: buildVisibilityMap(updatedVisibility),
    };
  });

  return NextResponse.json(saved);
}

export async function POST(request: Request) {
  return upsertProfileHandler(request);
}

export async function PUT(request: Request) {
  return upsertProfileHandler(request);
}

