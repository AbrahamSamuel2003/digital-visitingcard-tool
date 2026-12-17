"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

function LazyTemplatePreview({
  frontConfig,
  backConfig,
  profile,
  previewWidthPx,
}: {
  frontConfig: CardSideDesign;
  backConfig: CardSideDesign;
  profile: CardProfilePreviewData;
  previewWidthPx: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setIsNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsNear(entry.isIntersecting);
        }
      },
      { rootMargin: "500px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const previewHeightPx = Math.round((previewWidthPx * 51) / 89);

  return (
    <div
      ref={hostRef}
      className="grid w-full min-w-0 grid-cols-2 items-center justify-items-center gap-2.5 overflow-hidden rounded-lg bg-background p-2.5 sm:gap-3 sm:p-3"
    >
      {isNear ? (
        <>
          <div className="pointer-events-none flex select-none justify-center">
            <CardCanvas
              design={frontConfig}
              profile={profile}
              displayWidthPx={previewWidthPx}
            />
          </div>
          <div className="pointer-events-none flex select-none justify-center">
            <CardCanvas
              design={backConfig}
              profile={profile}
              displayWidthPx={previewWidthPx}
            />
          </div>
        </>
      ) : (
        <>
          <div className="pointer-events-none flex select-none justify-center">
            <div
              className="rounded-md border border-border/60 bg-secondary/50"
              style={{ width: `${previewWidthPx}px`, height: `${previewHeightPx}px` }}
            />
          </div>
          <div className="pointer-events-none flex select-none justify-center">
            <div
              className="rounded-md border border-border/60 bg-secondary/50"
              style={{ width: `${previewWidthPx}px`, height: `${previewHeightPx}px` }}
            />
          </div>
        </>
      )}
    </div>
  );
}

export function TemplatePicker({
  templates,
  profile,
}: {
  templates: TemplateOption[];
  profile: CardProfilePreviewData;
}) {
  const router = useRouter();
  const gridRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id ?? "");
  const [cardName, setCardName] = useState("My Visiting Card");
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const [previewWidthPx, setPreviewWidthPx] = useState(128);

  // Measure the single grid container once + on resize instead of 142 ResizeObservers
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const updateWidth = () => {
      const viewportSafeWidth = Math.max(
        260,
        document.documentElement.clientWidth - (window.innerWidth >= 640 ? 48 : 32)
      );
      const measuredWidth =
        grid.clientWidth > 0
          ? Math.min(grid.clientWidth, viewportSafeWidth)
          : viewportSafeWidth;
      const isTwoCols = window.innerWidth >= 768;
      const colWidth = isTwoCols ? (measuredWidth - 24) / 2 : measuredWidth;
      // Subtract card padding (p-3/p-4), preview container padding (p-2.5/p-3), and gap
      const chromeWidth = window.innerWidth >= 640 ? 68 : 58;
      const innerWidth = colWidth - chromeWidth;
      const next = Math.max(110, Math.min(210, Math.floor(innerWidth / 2)));
      setPreviewWidthPx(next);
    };

    updateWidth();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateWidth)
        : null;
    ro?.observe(grid);
    window.addEventListener("resize", updateWidth);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateWidth);
    };
  }, []);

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
    <form onSubmit={handleCreate} className="space-y-4 sm:space-y-5">
      {/* Compact Sticky Top Action Bar — always accessible while scrolling */}
      <div className="sticky top-16 z-20 flex items-center gap-2 rounded-xl border border-border bg-card/95 p-2.5 shadow-sm backdrop-blur sm:items-end sm:gap-3 sm:p-4">
        <div className="min-w-0 flex-1 space-y-1">
          <label className="hidden text-xs font-medium text-foreground sm:block">
            Card Title
          </label>
          <Input
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            placeholder="Enter card title"
            aria-label="Card Title"
            className="h-9 text-base sm:h-10 sm:text-sm"
            required
          />
          {selectedTemplate && (
            <p className="truncate px-1 text-[11px] text-muted-foreground md:hidden">
              Template:{" "}
              <span className="font-semibold text-foreground">
                {selectedTemplate.name}
              </span>
            </p>
          )}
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
        <Button
          type="submit"
          size="sm"
          disabled={isCreating || !selectedId}
          className="h-9 shrink-0 px-3 sm:h-10 sm:px-4"
        >
          <span className="sm:hidden">{isCreating ? "..." : "Create"}</span>
          <span className="hidden sm:inline">
            {isCreating ? "Creating..." : "Create & Open Designer"}
          </span>
          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </Button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer sm:px-3 sm:text-xs ${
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
            className="pl-9 text-base sm:text-sm"
          />
        </div>
      </div>

      {/* Template Grid — Shows all matching templates with viewport-virtualized previews */}
      <div ref={gridRef} className="grid w-full min-w-0 gap-4 sm:gap-6 md:grid-cols-2">
        {filtered.map((tpl) => {
          const isSelected = tpl.id === selectedId;
          const isThisCreating = creatingId === tpl.id;
          return (
            <div
              key={tpl.id}
              onClick={() => setSelectedId(tpl.id)}
              aria-pressed={isSelected}
              className={`group w-full min-w-0 cursor-pointer overflow-hidden rounded-xl border p-3 transition-all sm:p-4 ${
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

              <LazyTemplatePreview
                frontConfig={tpl.frontConfig}
                backConfig={tpl.backConfig}
                profile={profile}
                previewWidthPx={previewWidthPx}
              />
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
