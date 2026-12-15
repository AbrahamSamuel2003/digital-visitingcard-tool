import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import { getCachedActiveTemplates } from "@/lib/templates-cache";
import { TemplatePicker } from "@/components/cards/template-picker";

export default async function CreateCardPage() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login");
  }

  const [templates, profile] = await Promise.all([
    getCachedActiveTemplates(),
    db.userProfile.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Choose a Visiting Card Template
        </h1>
        <p className="text-sm text-muted-foreground">
          Every template is 100% editable—drag elements, customize colors or
          gradients, and fine-tune both front and back sides.
        </p>
      </div>

      <TemplatePicker
        templates={templates}
        profile={
          profile ?? {
            fullName: session.user.name,
            email: session.user.email,
          }
        }
      />
    </div>
  );
}
