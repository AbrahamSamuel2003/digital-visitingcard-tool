"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Search } from "lucide-react";
import { toast } from "sonner";
import type { CardSideDesign } from "@/types/card-design";
import {
  CardCanvas,
  type CardProfilePreviewData,
} from "@/components/designer/card-canvas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface TemplateOption {
  id: string;
  name: string;
  category: string;
  frontConfig: CardSideDesign;
  backConfig: CardSideDesign;
}

const CATEGORIES = [
  "ALL",
  "CORPORATE",
  "MINIMAL",
  "CREATIVE",
  "LUXURY",
  "TECHNOLOGY",
  "PERSONAL_BRANDING",
] as const;

export function TemplatePicker({
  templates,
  profile,
}: {
  templates: TemplateOption[];
  profile: CardProfilePreviewData;
}) {
  const router = useRouter();
  const [category, setCategory] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? "");
  const [cardName, setCardName] = useState("My Visiting Card");
  const [creatingId, setCreatingId] = useState<string | null>(null);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedId) ?? null,
    [templates, selectedId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      const matchesCat = category === "ALL" || t.category === category;
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [templates, category, search]);

  async function createCardWithTemplate(templateId: string) {
    if (!templateId) {
      toast.error("Please select a template");
      return;
    }
    const chosen = templates.find((t) => t.id === templateId);
    const resolvedTitle =
      cardName.trim() === "My Visiting Card" && chosen
        ? chosen.name
        : cardName.trim() || "My Visiting Card";

    setCreatingId(templateId);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cardName: resolvedTitle, templateId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create card");

      toast.success("Card created. Opening studio editor...");
      router.push(`/dashboard/cards/${data.card.id}/edit`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create card");
      setCreatingId(null);
    }
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    void createCardWithTemplate(selectedId);
  }

  const isCreating = creatingId !== null;

  return (
    <form onSubmit={handleCreate} className="space-y-5">
      {/* Sticky Top Action Bar — always accessible while scrolling */}
      <div className="sticky top-16 z-20 flex flex-col gap-3 rounded-xl border border-border bg-card/95 p-4 shadow-sm backdrop-blur sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium text-foreground">
            Card Title
          </label>
          <Input
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            placeholder="e.g. Executive Card 2026"
            required
          />
        </div>
        {selectedTemplate && (
          <div className="hidden flex-col justify-center px-2 text-right md:flex">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Selected Template
            </span>
            <span className="max-w-[180px] truncate text-xs font-semibold text-foreground">
              {selectedTemplate.name}
            </span>
          </div>
        )}
        <Button type="submit" disabled={isCreating || !selectedId}>
          {isCreating ? "Creating..." : "Create & Open Designer"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                category === cat
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="pl-9"
          />
        </div>
      </div>

      {/* Template Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((tpl) => {
          const isSelected = tpl.id === selectedId;
          const isThisCreating = creatingId === tpl.id;
          return (
            <div
              key={tpl.id}
              onClick={() => setSelectedId(tpl.id)}
              className={`group cursor-pointer rounded-xl border p-4 transition-all ${
                isSelected
                  ? "border-brand-accent bg-card ring-2 ring-brand-accent/30"
                  : "border-border bg-card hover:border-foreground/30"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-semibold text-foreground">
                      {tpl.name}
                    </h3>
                    {isSelected && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-accent text-brand-accent-foreground">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {tpl.category.replace("_", " ")}
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant={isSelected ? "default" : "outline"}
                  disabled={isCreating}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(tpl.id);
                    void createCardWithTemplate(tpl.id);
                  }}
                  className="shrink-0"
                >
                  {isThisCreating ? "Opening..." : "Use Template"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 rounded-lg bg-background p-3">
                <CardCanvas
                  design={tpl.frontConfig}
                  profile={profile}
                  displayWidthPx={210}
                />
                <CardCanvas
                  design={tpl.backConfig}
                  profile={profile}
                  displayWidthPx={210}
                />
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No templates found matching &ldquo;{search}&rdquo;.
        </div>
      )}
    </form>
  );
}
