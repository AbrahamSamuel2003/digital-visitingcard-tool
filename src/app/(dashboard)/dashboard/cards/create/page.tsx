import { db } from "@/lib/db";
import { getServerSession } from "@/lib/session";
import type { CardSideDesign } from "@/types/card-design";
import {
  TemplatePicker,
  type TemplateOption,
} from "@/components/cards/template-picker";

export default async function CreateCardPage() {
  const session = await getServerSession();
  const [templates, profile] = await Promise.all([
    db.cardTemplate.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    }),
    db.userProfile.findFirst({
      where: { userId: session!.user.id },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const formatted: TemplateOption[] = templates.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    frontConfig: t.frontConfig as unknown as CardSideDesign,
    backConfig: t.backConfig as unknown as CardSideDesign,
  }));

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
        templates={formatted}
        profile={
          profile ?? {
            fullName: session!.user.name,
            email: session!.user.email,
          }
        }
      />
    </div>
  );
}

