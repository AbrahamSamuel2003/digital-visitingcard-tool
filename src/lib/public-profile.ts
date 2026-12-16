import { db } from "@/lib/db";
import { VISIBILITY_FIELDS } from "@/lib/validators/profile";

export interface PublicProfilePayload {
  cardId: string;
  ownerId: string;
  publicId: string;
  cardName: string;
  fullName: string;
  designation: string | null;
  companyName: string | null;
  department: string | null;
  profileImage: string | null;
  companyLogo: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  companyUrl: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  bio: string | null;
  linkedin: string | null;
  instagram: string | null;
  facebook: string | null;
  twitterX: string | null;
}

export async function getPublishedPublicProfile(
  identifier: string
): Promise<{ status: "ok"; data: PublicProfilePayload } | { status: "unavailable" } | { status: "not_found" }> {
  const card = await db.visitingCard.findFirst({
    where: {
      OR: [{ publicId: identifier }, { publicSlug: identifier }],
    },
    include: {
      profile: {
        include: { visibility: true },
      },
    },
  });

  if (!card) {
    return { status: "not_found" };
  }

  if (card.status !== "PUBLISHED") {
    return { status: "unavailable" };
  }

  const visMap = new Map<string, boolean>();
  for (const f of VISIBILITY_FIELDS) {
    visMap.set(f, true);
  }
  for (const row of card.profile.visibility) {
    visMap.set(row.fieldName, row.isVisible);
  }

  const isVis = (field: string) => visMap.get(field) ?? true;
  const p = card.profile;

  return {
    status: "ok",
    data: {
      cardId: card.id,
      ownerId: card.userId,
      publicId: card.publicId,
      cardName: card.cardName,
      fullName: p.fullName,
      designation: p.designation,
      companyName: p.companyName,
      department: p.department,
      profileImage: p.profileImage,
      companyLogo: p.companyLogo,
      phone: isVis("phone") ? p.phone : null,
      whatsapp: isVis("whatsapp") ? p.whatsapp : null,
      email: isVis("email") ? p.email : null,
      website: isVis("website") ? p.website : null,
      companyUrl: isVis("companyUrl") ? p.companyUrl : null,
      address: isVis("address") ? p.address : null,
      city: isVis("address") ? p.city : null,
      state: isVis("address") ? p.state : null,
      country: isVis("address") ? p.country : null,
      bio: isVis("bio") ? p.bio : null,
      linkedin: isVis("linkedin") ? p.linkedin : null,
      instagram: isVis("instagram") ? p.instagram : null,
      facebook: isVis("facebook") ? p.facebook : null,
      twitterX: isVis("twitterX") ? p.twitterX : null,
    },
  };
}

