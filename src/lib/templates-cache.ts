import { db } from "@/lib/db";
import type { CardSideDesign } from "@/types/card-design";
import type { TemplateOption } from "@/components/cards/template-picker";

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
let cachedTemplates: TemplateOption[] | null = null;
let cacheExpiresAt = 0;
let inFlightPromise: Promise<TemplateOption[]> | null = null;

export async function getCachedActiveTemplates(): Promise<TemplateOption[]> {
  const now = Date.now();
  if (cachedTemplates && now < cacheExpiresAt) {
    return cachedTemplates;
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = db.cardTemplate
    .findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    })
    .then((templates) => {
      const mapped: TemplateOption[] = templates.map((t) => ({
        id: t.id,
        name: t.name,
        category: t.category,
        frontConfig: t.frontConfig as unknown as CardSideDesign,
        backConfig: t.backConfig as unknown as CardSideDesign,
      }));
      cachedTemplates = mapped;
      cacheExpiresAt = Date.now() + CACHE_TTL_MS;
      return mapped;
    })
    .finally(() => {
      inFlightPromise = null;
    });

  return inFlightPromise;
}
