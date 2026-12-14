import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import type { CardSideDesign } from "@/types/card-design";
import type { TemplateOption } from "@/components/cards/template-picker";

export const getCachedActiveTemplates = unstable_cache(
  async (): Promise<TemplateOption[]> => {
    const templates = await db.cardTemplate.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });
    return templates.map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      frontConfig: t.frontConfig as unknown as CardSideDesign,
      backConfig: t.backConfig as unknown as CardSideDesign,
    }));
  },
  ["active-card-templates-v1"],
  { revalidate: 3600 }
);

