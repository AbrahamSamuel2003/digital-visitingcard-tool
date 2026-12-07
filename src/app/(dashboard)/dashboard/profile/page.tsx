import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { VISIBILITY_FIELDS } from "@/lib/validators/profile";
import {
  ProfileForm,
  type ProfileFormData,
} from "@/components/profile/profile-form";

export default async function ProfilePage() {
  const session = await getServerSession();
  const user = session!.user;

  const profile = await db.userProfile.findFirst({
    where: { userId: user.id },
    include: { visibility: true },
    orderBy: { createdAt: "asc" },
  });

  const initialData: ProfileFormData = {
    id: profile?.id,
    profileLabel: profile?.profileLabel ?? "Primary Profile",
    fullName: profile?.fullName ?? user.name ?? "",
    designation: profile?.designation ?? "",
    companyName: profile?.companyName ?? "",
    department: profile?.department ?? "",
    profileImage: profile?.profileImage ?? "",
    companyLogo: profile?.companyLogo ?? "",
    phone: profile?.phone ?? "",
    whatsapp: profile?.whatsapp ?? "",
    email: profile?.email ?? user.email ?? "",
    website: profile?.website ?? "",
    companyUrl: profile?.companyUrl ?? "",
    address: profile?.address ?? "",
    city: profile?.city ?? "",
    state: profile?.state ?? "",
    country: profile?.country ?? "",
    bio: profile?.bio ?? "",
    linkedin: profile?.linkedin ?? "",
    instagram: profile?.instagram ?? "",
    facebook: profile?.facebook ?? "",
    twitterX: profile?.twitterX ?? "",
  };

  const visibilityMap: Record<string, boolean> = {};
  for (const field of VISIBILITY_FIELDS) {
    visibilityMap[field] = true;
  }
  for (const row of profile?.visibility ?? []) {
    visibilityMap[row.fieldName] = row.isVisible;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Profile Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Update your professional identity once—every published visiting card QR
          code automatically displays these latest details.
        </p>
      </div>

      <ProfileForm
        initialData={initialData}
        initialVisibility={visibilityMap}
      />
    </div>
  );
}

