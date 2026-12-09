"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { nanoid } from "nanoid";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Save,
  Plus,
  Globe,
  QrCode,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Trash2,
  Grid,
  Shield,
  FileDown,
  Search,
  ChevronLeft,
  ChevronRight,
  Bold,
  Minus,
  SlidersHorizontal,
  LayoutTemplate,
  Layers,
  Palette,
  LayoutGrid,
  Copy,
  X,
  Type,
  Undo2,
  Redo2,
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyCenter,
  ZoomIn,
  ZoomOut,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import type {
  CardElement,
  CardFontFamily,
  CardSide,
  CardSideDesign,
  TextAlignment,
} from "@/types/card-design";
import {
  CardCanvas,
  type CardProfilePreviewData,
} from "@/components/designer/card-canvas";
import { ColorControl } from "@/components/designer/color-control";
import type { TemplateOption } from "@/components/cards/template-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const FONT_OPTIONS: CardFontFamily[] = [
  "Inter",
  "Plus Jakarta Sans",
  "Playfair Display",
  "Space Grotesk",
  "Montserrat",
  "Lora",
  "JetBrains Mono",
  "Oswald",
  "Cormorant Garamond",
  "Orbitron",
  "Great Vibes",
  "Patrick Hand",
  "Brush Script MT",
];

const GRADIENT_ANGLES = [0, 45, 90, 135, 180];

const NON_TEXT_ELEMENT_TYPES = [
  "qrCode",
  "companyLogo",
  "profilePhoto",
  "divider",
  "accentBar",
  "vectorShape",
  "iconBadge",
  "imageAsset",
];

interface CardEditorProps {
  cardId: string;
  initialCardName: string;
  initialStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  initialFront: CardSideDesign;
  initialBack: CardSideDesign;
  initialWidthMm: number;
  initialHeightMm: number;
  initialBleedMm: number;
  qrSvg: string | null;
  profile: CardProfilePreviewData;
  templates: TemplateOption[];
}

export function CardEditor({
  cardId,
  initialCardName,
  initialStatus,
  initialFront,
  initialBack,
  initialWidthMm,
  initialHeightMm,
  initialBleedMm,
  qrSvg,
  profile,
  templates,
}: CardEditorProps) {
  const [cardName, setCardName] = useState(initialCardName);
  const [status, setStatus] = useState(initialStatus);
  const [frontDesign, setFrontDesign] = useState<CardSideDesign>(initialFront);
  const [backDesign, setBackDesign] = useState<CardSideDesign>(initialBack);
  const [widthMm, setWidthMm] = useState(initialWidthMm);
  const [heightMm, setHeightMm] = useState(initialHeightMm);
  const [bleedMm, setBleedMm] = useState(initialBleedMm);

  const [viewMode, setViewMode] = useState<"front" | "back" | "both">("front");
  const [activeSide, setActiveSide] = useState<CardSide>("front");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<"templates" | "elements" | "background">(
    "templates"
  );
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [templateSearch, setTemplateSearch] = useState("");
  const [templateCategory, setTemplateCategory] = useState("ALL");
  const [mobileSheet, setMobileSheet] = useState<"none" | "tools" | "pages">(
    "none"
  );
  const [mobileTab, setMobileTab] = useState<
    "templates" | "elements" | "backdrop" | "inspect"
  >("templates");
  const [viewportWidth, setViewportWidth] = useState<number>(1280);

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const [zoom, setZoom] = useState<number>(1);
  const [showSafeMargins, setShowSafeMargins] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);

  type DesignSnapshot = { front: CardSideDesign; back: CardSideDesign };
  const [undoStack, setUndoStack] = useState<DesignSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<DesignSnapshot[]>([]);
  const latestDesignRef = useRef<DesignSnapshot>({
    front: initialFront,
    back: initialBack,
  });
  const dragSnapshotRef = useRef<DesignSnapshot | null>(null);
  const lastHistoryAtRef = useRef<number>(0);

  // Mobile two-finger pinch-to-zoom / element-resize state
  const [isPinching, setIsPinching] = useState(false);
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    element?: {
      id: string;
      side: CardSide;
      origWidthMm: number;
      origHeightMm: number;
      origXMm: number;
      origYMm: number;
      origFontSizePt: number;
      isText: boolean;
    };
    didResize?: boolean;
  } | null>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    latestDesignRef.current = { front: frontDesign, back: backDesign };
  }, [frontDesign, backDesign]);

  function recordHistory(coalesceMs = 0) {
    const now = Date.now();
    if (coalesceMs > 0 && now - lastHistoryAtRef.current < coalesceMs) {
      return;
    }
    lastHistoryAtRef.current = now;
    const snap = latestDesignRef.current;
    setUndoStack((prev) => [...prev.slice(-39), snap]);
    setRedoStack([]);
  }

  function handleUndo() {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const target = prev[prev.length - 1];
      setRedoStack((r) => [...r.slice(-39), latestDesignRef.current]);
      setFrontDesign(target.front);
      setBackDesign(target.back);
      return prev.slice(0, -1);
    });
  }

  function handleRedo() {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const target = prev[prev.length - 1];
      setUndoStack((u) => [...u.slice(-39), latestDesignRef.current]);
      setFrontDesign(target.front);
      setBackDesign(target.back);
      return prev.slice(0, -1);
    });
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (key === "y" || (key === "z" && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [saveState, setSaveState] = useState<"saved" | "saving" | "unsaved">(
    "saved"
  );
  const isFirstRender = useRef(true);

  const activeDesign = activeSide === "front" ? frontDesign : backDesign;
  const setActiveDesign =
    activeSide === "front" ? setFrontDesign : setBackDesign;

  const selectedElement =
    activeDesign.elements.find((el) => el.id === selectedId) ?? null;

  const isTextElement =
    selectedElement !== null &&
    !NON_TEXT_ELEMENT_TYPES.includes(selectedElement.type);

  const categories = useMemo(() => {
    const set = new Set<string>();
    templates.forEach((t) => set.add(t.category));
    return ["ALL", ...Array.from(set)];
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    const q = templateSearch.trim().toLowerCase();
    return templates.filter((t) => {
      const matchesCat =
        templateCategory === "ALL" || t.category === templateCategory;
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [templates, templateSearch, templateCategory]);

  async function persistDesign(silent = false) {
    setSaveState("saving");
    try {
      const res = await fetch(`/api/cards/${cardId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cardName,
          frontDesign,
          backDesign,
          cardWidth: widthMm,
          cardHeight: heightMm,
          bleedMm,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      setSaveState("saved");
      if (!silent) toast.success("Card design saved");
    } catch {
      setSaveState("unsaved");
      if (!silent) toast.error("Failed to save design");
    }
  }

  // Debounced auto-save
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setSaveState("unsaved");
    const timer = setTimeout(() => {
      void persistDesign(true);
    }, 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardName, frontDesign, backDesign, widthMm, heightMm, bleedMm]);

  function updateSideDesign(
    updater: (prev: CardSideDesign) => CardSideDesign,
    options?: { skipHistory?: boolean; coalesceMs?: number }
  ) {
    if (!options?.skipHistory) {
      recordHistory(options?.coalesceMs ?? 350);
    }
    setActiveDesign((prev) => updater(prev));
  }

  function updateElement(
    elementId: string,
    patch: Partial<CardElement>,
    targetSide: CardSide = activeSide,
    options?: { skipHistory?: boolean; coalesceMs?: number }
  ) {
    if (!options?.skipHistory) {
      recordHistory(options?.coalesceMs ?? 350);
    }
    const setter = targetSide === "front" ? setFrontDesign : setBackDesign;
    setter((prev) => ({
      ...prev,
      elements: prev.elements.map((el) =>
        el.id === elementId ? { ...el, ...patch } : el
      ),
    }));
  }

  function scaleElement(el: CardElement, direction: 1 | -1) {
    if (!NON_TEXT_ELEMENT_TYPES.includes(el.type)) {
      const nextSize = Math.max(
        5,
        Math.min(32, Number(((el.fontSizePt ?? 9) + direction * 0.5).toFixed(1)))
      );
      updateElement(el.id, { fontSizePt: nextSize }, activeSide, {
        coalesceMs: 0,
      });
      return;
    }
    const factor = direction > 0 ? 1.1 : 0.9;
    const nextW = Math.max(
      2,
      Math.min(widthMm, Number((el.widthMm * factor).toFixed(1)))
    );
    const nextH = Math.max(
      1,
      Math.min(heightMm, Number((el.heightMm * factor).toFixed(1)))
    );
    const nextX = Math.max(
      0,
      Math.min(widthMm - nextW, Number((el.xMm - (nextW - el.widthMm) / 2).toFixed(1)))
    );
    const nextY = Math.max(
      0,
      Math.min(heightMm - nextH, Number((el.yMm - (nextH - el.heightMm) / 2).toFixed(1)))
    );
    updateElement(
      el.id,
      { widthMm: nextW, heightMm: nextH, xMm: nextX, yMm: nextY },
      activeSide,
      { coalesceMs: 0 }
    );
  }

  function centerElement(el: CardElement, axis: "x" | "y") {
    if (axis === "x") {
      updateElement(
        el.id,
        { xMm: Number(((widthMm - el.widthMm) / 2).toFixed(1)) },
        activeSide,
        { coalesceMs: 0 }
      );
    } else {
      updateElement(
        el.id,
        { yMm: Number(((heightMm - el.heightMm) / 2).toFixed(1)) },
        activeSide,
        { coalesceMs: 0 }
      );
    }
  }

  function addCustomTextElement() {
    const newEl: CardElement = {
      id: `custom-${nanoid(6)}`,
      type: "customText",
      label: "Custom Text",
      visible: true,
      xMm: 10,
      yMm: 10,
      widthMm: 45,
      heightMm: 6,
      text: "Custom Text",
      fontFamily: "Inter",
      fontSizePt: 9,
      fontWeight: "medium",
      color: activeDesign.textColor,
      align: "left",
    };
    updateSideDesign((prev) => ({
      ...prev,
      elements: [...prev.elements, newEl],
    }));
    setSelectedId(newEl.id);
  }

  function removeElement(elementId: string) {
    updateSideDesign((prev) => ({
      ...prev,
      elements: prev.elements.filter((el) => el.id !== elementId),
    }));
    if (selectedId === elementId) setSelectedId(null);
  }

  function applyTemplate(tpl: TemplateOption) {
    recordHistory(0);
    setFrontDesign(tpl.frontConfig);
    setBackDesign(tpl.backConfig);
    setSelectedId(null);
    toast.success(`Applied "${tpl.name}" template`);
  }

  async function togglePublish() {
    const nextStatus = status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const res = await fetch(`/api/cards/${cardId}/publish`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error();
      setStatus(nextStatus);
      toast.success(
        nextStatus === "PUBLISHED"
          ? "Card published! Dynamic QR is now live."
          : "Card moved back to Draft."
      );
    } catch {
      toast.error("Could not update publish status");
    }
  }

  const baseWidthPx =
    viewportWidth < 1024
      ? Math.max(260, Math.min(460, viewportWidth - 40))
      : 520;
  const displayWidthPx = Math.round(baseWidthPx * zoom);

  return (
    <div className="flex h-[calc(100dvh-7.5rem)] lg:h-[calc(100vh-4rem)] flex-col overflow-hidden bg-background">
      {/* Top Studio Header Bar */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-1.5 sm:gap-2 border-b border-border bg-card px-2.5 sm:px-3">
        <div className="flex flex-1 items-center gap-1.5 sm:gap-2 min-w-0">
          <Link href="/dashboard/cards" className="shrink-0">
            <Button variant="ghost" size="sm" className="h-8 px-2">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Cards</span>
            </Button>
          </Link>
          <Input
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            className="h-8 w-full min-w-0 max-w-[208px] text-xs font-semibold"
            aria-label="Card name"
          />
          <span className="hidden font-mono text-[11px] text-muted-foreground md:inline shrink-0">
            {saveState === "saving"
              ? "Saving..."
              : saveState === "unsaved"
              ? "Unsaved"
              : "Saved"}
          </span>
        </div>

        {/* Front / Back / Both Switcher */}
        <div className="hidden shrink-0 sm:inline-flex rounded-lg border border-border bg-background p-0.5">
          {(["front", "back", "both"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setViewMode(mode);
                if (mode === "front" || mode === "back") {
                  setActiveSide(mode);
                  setSelectedId(null);
                }
              }}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                viewMode === mode
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {mode === "both" ? "Both" : mode}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            className="hidden sm:inline-flex h-8 w-8 p-0"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="hidden sm:inline-flex h-8 w-8 p-0"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-2 sm:px-2.5 text-xs"
            onClick={() => persistDesign(false)}
            aria-label="Save card design"
          >
            <Save className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Save</span>
          </Button>
          <Button
            variant={status === "PUBLISHED" ? "secondary" : "default"}
            size="sm"
            className="h-8 px-2 sm:px-2.5 text-xs"
            onClick={togglePublish}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{status === "PUBLISHED" ? "Published" : "Publish"}</span>
          </Button>
          <Link href={`/dashboard/cards/${cardId}`}>
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2 sm:px-2.5 text-xs"
              aria-label="Preview and QR"
            >
              <QrCode className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">QR</span>
            </Button>
          </Link>
          <a href={`/api/export/${cardId}`} download>
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2 sm:px-2.5 text-xs"
              aria-label="Export PDF"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">PDF</span>
            </Button>
          </a>
          <Button
            variant={inspectorOpen ? "secondary" : "outline"}
            size="sm"
            className="hidden h-8 px-2 text-xs xl:inline-flex"
            onClick={() => setInspectorOpen((o) => !o)}
            title="Toggle Properties Inspector"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Main Studio Body: Dark Template Drawer + Center Workspace + Collapsible Inspector */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* LEFT DRAWER: Light Studio 2-Column Visual Templates / Elements / Backdrop (Desktop) */}
        <div className="relative hidden lg:flex shrink-0">
          <aside
            className={`flex flex-col bg-card text-foreground border-r border-border transition-all duration-200 overflow-hidden ${
              drawerOpen ? "w-[288px] sm:w-[312px]" : "w-0 border-r-0"
            }`}
          >
            {/* Drawer Mode Tabs */}
            <div className="grid grid-cols-3 gap-1.5 border-b border-border bg-muted/40 p-2 shrink-0">
              <button
                type="button"
                onClick={() => setLeftTab("templates")}
                className={`flex items-center justify-center gap-1 rounded-md py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                  leftTab === "templates"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-background hover:text-foreground"
                }`}
              >
                <LayoutTemplate className="h-3.5 w-3.5" />
                Templates
              </button>
              <button
                type="button"
                onClick={() => setLeftTab("elements")}
                className={`flex items-center justify-center gap-1 rounded-md py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                  leftTab === "elements"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-background hover:text-foreground"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Elements
              </button>
              <button
                type="button"
                onClick={() => setLeftTab("background")}
                className={`flex items-center justify-center gap-1 rounded-md py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                  leftTab === "background"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-background hover:text-foreground"
                }`}
              >
                <Palette className="h-3.5 w-3.5" />
                Backdrop
              </button>
            </div>

            {leftTab === "templates" && (
              <div className="flex flex-1 flex-col min-h-0">
                {/* Search & Category */}
                <div className="space-y-2.5 border-b border-border bg-background/50 p-3.5 shrink-0">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                    <input
                      type="text"
                      value={templateSearch}
                      onChange={(e) => setTemplateSearch(e.target.value)}
                      placeholder="Search Templates..."
                      className="h-9 w-full rounded-md border border-input bg-card pl-8 pr-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  <select
                    value={templateCategory}
                    onChange={(e) => setTemplateCategory(e.target.value)}
                    className="h-8 w-full rounded-md border border-input bg-card px-2.5 text-[11px] font-medium text-foreground focus:outline-none"
                    aria-label="Filter template category"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === "ALL"
                          ? `All Templates (${templates.length})`
                          : cat.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2-Column Visual Card Thumbnails */}
                <div className="flex-1 overflow-y-auto p-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    {filteredTemplates.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyTemplate(tpl)}
                        className="group relative flex flex-col items-start overflow-hidden rounded-lg border border-border bg-background transition-all hover:border-primary hover:ring-2 hover:ring-primary/25 cursor-pointer text-left shadow-xs"
                        title={`Apply ${tpl.name}`}
                      >
                        <div className="w-full overflow-hidden bg-muted/30 flex items-center justify-center p-1">
                          <CardCanvas
                            design={tpl.frontConfig}
                            profile={profile}
                            qrSvg={qrSvg}
                            widthMm={widthMm}
                            heightMm={heightMm}
                            displayWidthPx={132}
                            interactive={false}
                            showSafeMargins={false}
                            snapToGrid={false}
                          />
                        </div>
                        <div className="w-full truncate border-t border-border bg-card px-2 py-1.5 text-[10px] font-medium text-foreground">
                          {tpl.name}
                        </div>
                      </button>
                    ))}
                  </div>
                  {filteredTemplates.length === 0 && (
                    <p className="py-8 text-center text-xs text-muted-foreground">
                      No templates match &ldquo;{templateSearch}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            )}

            {leftTab === "elements" && (
              <div className="flex flex-1 flex-col min-h-0 p-3.5">
                <div className="mb-3 flex items-center justify-between shrink-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {activeSide} Layers
                  </span>
                  <button
                    type="button"
                    onClick={addCustomTextElement}
                    className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-[11px] font-medium text-primary-foreground hover:opacity-90 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    Add Text
                  </button>
                </div>

                <div className="flex-1 space-y-2 overflow-y-auto pr-0.5">
                  {activeDesign.elements.map((el) => {
                    const isSel = selectedId === el.id;
                    return (
                      <div
                        key={el.id}
                        onClick={() => setSelectedId(el.id)}
                        className={`flex items-center justify-between rounded-md border px-3 py-2 text-xs cursor-pointer transition-colors ${
                          isSel
                            ? "border-primary bg-primary/10 text-foreground"
                            : "border-border bg-background text-foreground hover:bg-muted/60"
                        }`}
                      >
                        <span className="truncate font-medium">{el.label}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updateElement(el.id, { visible: !el.visible });
                          }}
                          className="text-muted-foreground hover:text-foreground cursor-pointer"
                          title={el.visible ? "Hide element" : "Show element"}
                        >
                          {el.visible ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="mt-3 w-full rounded-md border border-dashed border-border py-2 text-[11px] font-medium text-muted-foreground hover:border-foreground/40 hover:text-foreground cursor-pointer shrink-0"
                >
                  Select Card Background
                </button>
              </div>
            )}

            {leftTab === "background" && (
              <div className="flex-1 space-y-4 overflow-y-auto p-3.5 text-foreground">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {activeSide} Side Backdrop
                </p>
                <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-muted/40 p-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateSideDesign((prev) => ({
                        ...prev,
                        backgroundType: "solid",
                      }))
                    }
                    className={`rounded py-1.5 text-xs font-medium cursor-pointer ${
                      (activeDesign.backgroundType ?? "solid") === "solid"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    Solid
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSideDesign((prev) => ({
                        ...prev,
                        backgroundType: "gradient",
                        gradient: prev.gradient ?? {
                          from: prev.backgroundColor,
                          to: prev.accentColor,
                          angleDeg: 135,
                        },
                      }))
                    }
                    className={`rounded py-1.5 text-xs font-medium cursor-pointer ${
                      activeDesign.backgroundType === "gradient"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    Gradient
                  </button>
                </div>

                {(activeDesign.backgroundType ?? "solid") === "solid" ? (
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">
                      Background Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={activeDesign.backgroundColor}
                        onChange={(e) =>
                          updateSideDesign((prev) => ({
                            ...prev,
                            backgroundColor: e.target.value,
                          }))
                        }
                        className="h-9 w-12 cursor-pointer rounded border border-input bg-transparent"
                      />
                      <span className="font-mono text-xs text-muted-foreground">
                        {activeDesign.backgroundColor}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-foreground">
                        Gradient Start
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={
                            activeDesign.gradient?.from ??
                            activeDesign.backgroundColor
                          }
                          onChange={(e) =>
                            updateSideDesign((prev) => ({
                              ...prev,
                              gradient: {
                                from: e.target.value,
                                to: prev.gradient?.to ?? prev.accentColor,
                                angleDeg: prev.gradient?.angleDeg ?? 135,
                              },
                            }))
                          }
                          className="h-8 w-10 cursor-pointer rounded border border-input bg-transparent"
                        />
                        <span className="font-mono text-xs text-muted-foreground">
                          {activeDesign.gradient?.from ??
                            activeDesign.backgroundColor}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-foreground">
                        Gradient End
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={
                            activeDesign.gradient?.to ?? activeDesign.accentColor
                          }
                          onChange={(e) =>
                            updateSideDesign((prev) => ({
                              ...prev,
                              gradient: {
                                from:
                                  prev.gradient?.from ?? prev.backgroundColor,
                                to: e.target.value,
                                angleDeg: prev.gradient?.angleDeg ?? 135,
                              },
                            }))
                          }
                          className="h-8 w-10 cursor-pointer rounded border border-input bg-transparent"
                        />
                        <span className="font-mono text-xs text-muted-foreground">
                          {activeDesign.gradient?.to ?? activeDesign.accentColor}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </aside>

          {/* Edge Collapse/Expand Chevron Handle */}
          <button
            type="button"
            onClick={() => setDrawerOpen((o) => !o)}
            className="absolute -right-3.5 top-1/2 z-20 flex h-12 w-3.5 -translate-y-1/2 items-center justify-center rounded-r-md border border-l-0 border-border bg-card text-muted-foreground shadow-sm hover:text-foreground cursor-pointer"
            title={drawerOpen ? "Collapse panel" : "Expand panel"}
          >
            {drawerOpen ? (
              <ChevronLeft className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </button>
        </div>

        {/* CENTER WORKSPACE: Contextual Formatting Toolbar + Canvas + Bottom Page Strip */}
        <div className="relative flex flex-1 flex-col min-w-0 bg-[#F1F5F9]">
          {/* Contextual Formatting Bar (Desktop, directly above canvas) */}
          <div className="hidden xl:flex h-11 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 overflow-x-auto">
            {isTextElement && selectedElement ? (
              <div className="flex items-center gap-2">
                <select
                  value={selectedElement.fontFamily ?? "Inter"}
                  onChange={(e) =>
                    updateElement(selectedElement.id, {
                      fontFamily: e.target.value as CardFontFamily,
                    })
                  }
                  className="h-7 rounded border border-input bg-background px-2 text-xs text-foreground"
                  aria-label="Font family"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>

                <div className="flex items-center rounded border border-input bg-background">
                  <button
                    type="button"
                    onClick={() => scaleElement(selectedElement, -1)}
                    className="px-1.5 py-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Decrease font size"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="px-1.5 font-mono text-xs text-foreground">
                    {selectedElement.fontSizePt ?? 9}
                  </span>
                  <button
                    type="button"
                    onClick={() => scaleElement(selectedElement, 1)}
                    className="px-1.5 py-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Increase font size"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateElement(selectedElement.id, {
                      fontWeight:
                        selectedElement.fontWeight === "bold"
                          ? "normal"
                          : "bold",
                    })
                  }
                  className={`flex h-7 w-7 items-center justify-center rounded border cursor-pointer ${
                    selectedElement.fontWeight === "bold"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background text-muted-foreground hover:text-foreground"
                  }`}
                  title="Toggle Bold"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>

                <div className="flex items-center rounded border border-input bg-background p-0.5">
                  {(
                    [
                      ["left", AlignLeft],
                      ["center", AlignCenter],
                      ["right", AlignRight],
                    ] as const
                  ).map(([align, Icon]) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() =>
                        updateElement(selectedElement.id, {
                          align: align as TextAlignment,
                        })
                      }
                      className={`rounded p-1 cursor-pointer ${
                        (selectedElement.align ?? "left") === align
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      title={`Align ${align}`}
                    >
                      <Icon className="h-3 w-3" />
                    </button>
                  ))}
                </div>

                <label
                  className="flex items-center gap-1.5 rounded border border-input bg-background px-1.5 py-0.5 text-xs cursor-pointer"
                  title="Text color"
                >
                  <input
                    type="color"
                    value={selectedElement.color ?? activeDesign.textColor}
                    onChange={(e) =>
                      updateElement(selectedElement.id, {
                        color: e.target.value,
                      })
                    }
                    className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="hidden font-mono text-[10px] text-muted-foreground sm:inline">
                    {selectedElement.color ?? activeDesign.textColor}
                  </span>
                </label>

                <div className="flex items-center rounded border border-input bg-background p-0.5">
                  <button
                    type="button"
                    onClick={() => centerElement(selectedElement, "x")}
                    className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Center horizontally on card"
                  >
                    <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => centerElement(selectedElement, "y")}
                    className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Center vertically on card"
                  >
                    <AlignVerticalJustifyCenter className="h-3.5 w-3.5" />
                  </button>
                </div>

                {selectedElement.type === "customText" && (
                  <button
                    type="button"
                    onClick={() => removeElement(selectedElement.id)}
                    className="flex h-7 w-7 items-center justify-center rounded border border-input bg-background text-destructive hover:bg-destructive/10 cursor-pointer"
                    title="Delete element"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ) : selectedElement ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-foreground">
                  {selectedElement.label}
                </span>

                <div className="flex items-center rounded border border-input bg-background">
                  <button
                    type="button"
                    onClick={() => scaleElement(selectedElement, -1)}
                    className="px-1.5 py-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Shrink element"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="px-1.5 font-mono text-[11px] text-foreground">
                    {selectedElement.widthMm}×{selectedElement.heightMm}mm
                  </span>
                  <button
                    type="button"
                    onClick={() => scaleElement(selectedElement, 1)}
                    className="px-1.5 py-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Enlarge element"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <div className="flex items-center rounded border border-input bg-background p-0.5">
                  <button
                    type="button"
                    onClick={() => centerElement(selectedElement, "x")}
                    className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Center horizontally on card"
                  >
                    <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => centerElement(selectedElement, "y")}
                    className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Center vertically on card"
                  >
                    <AlignVerticalJustifyCenter className="h-3.5 w-3.5" />
                  </button>
                </div>

                {(selectedElement.type === "accentBar" ||
                  selectedElement.type === "divider" ||
                  selectedElement.type === "vectorShape" ||
                  selectedElement.type === "iconBadge") && (
                  <label
                    className="flex items-center gap-1.5 rounded border border-input bg-background px-1.5 py-0.5 text-xs cursor-pointer"
                    title="Element color"
                  >
                    <input
                      type="color"
                      value={
                        selectedElement.backgroundColor ??
                        activeDesign.accentColor
                      }
                      onChange={(e) =>
                        updateElement(selectedElement.id, {
                          backgroundColor: e.target.value,
                        })
                      }
                      className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                    />
                  </label>
                )}

                <button
                  type="button"
                  onClick={() => removeElement(selectedElement.id)}
                  className="flex h-7 w-7 items-center justify-center rounded border border-input bg-background text-destructive hover:bg-destructive/10 cursor-pointer"
                  title="Remove element"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground capitalize">
                  {activeSide} Canvas
                </span>
                <span>·</span>
                <label className="flex items-center gap-1.5 rounded border border-input bg-background px-1.5 py-0.5 cursor-pointer">
                  <input
                    type="color"
                    value={activeDesign.backgroundColor}
                    onChange={(e) =>
                      updateSideDesign((prev) => ({
                        ...prev,
                        backgroundColor: e.target.value,
                      }))
                    }
                    className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-[10px]">
                    {activeDesign.backgroundColor}
                  </span>
                </label>
                <span className="hidden md:inline text-[11px]">
                  Click any element on the card to edit font, color, or drag
                </span>
              </div>
            )}

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setSnapToGrid((s) => !s)}
                className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  snapToGrid
                    ? "border-brand-accent text-brand-accent bg-brand-accent/5"
                    : "border-border text-muted-foreground"
                }`}
              >
                <Grid className="h-3 w-3" />
                <span className="hidden sm:inline">Snap</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSafeMargins((s) => !s)}
                className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  showSafeMargins
                    ? "border-brand-accent text-brand-accent bg-brand-accent/5"
                    : "border-border text-muted-foreground"
                }`}
              >
                <Shield className="h-3 w-3" />
                <span className="hidden sm:inline">Safe Margin</span>
              </button>
            </div>
          </div>

          {/* Mobile Quick Bar: Undo/Redo & Pinch Zoom Status (< xl) */}
          <div className="flex items-center justify-between gap-2 border-b border-border bg-card/90 px-3 py-1.5 xl:hidden">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-foreground disabled:opacity-40"
                aria-label="Undo"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-foreground disabled:opacity-40"
                aria-label="Redo"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
              {selectedElement && (
                <span className="ml-1 truncate max-w-[130px] rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-primary">
                  Pinch:{" "}
                  {isTextElement
                    ? `${selectedElement.fontSizePt ?? 9}pt`
                    : `${selectedElement.widthMm}×${selectedElement.heightMm}mm`}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted-foreground"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="h-7 rounded-md border border-border bg-background px-2 font-mono text-[11px] text-foreground"
                title="Tap to reset zoom"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background text-muted-foreground"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Center Canvas Stage */}
          <div
            className="flex flex-1 flex-col items-center justify-start gap-4 overflow-auto p-4 pb-24 xl:justify-center xl:gap-6 xl:p-8"
            onClick={() => setSelectedId(null)}
            onTouchStart={(e) => {
              if (e.touches.length === 2) {
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const dist = Math.hypot(dx, dy) || 1;
                if (selectedElement) {
                  dragSnapshotRef.current = {
                    front: frontDesign,
                    back: backDesign,
                  };
                  pinchStartRef.current = {
                    dist,
                    zoom,
                    element: {
                      id: selectedElement.id,
                      side: activeSide,
                      origWidthMm: selectedElement.widthMm,
                      origHeightMm: selectedElement.heightMm,
                      origXMm: selectedElement.xMm,
                      origYMm: selectedElement.yMm,
                      origFontSizePt: selectedElement.fontSizePt ?? 9,
                      isText: isTextElement,
                    },
                    didResize: false,
                  };
                } else {
                  pinchStartRef.current = { dist, zoom };
                }
                setIsPinching(true);
              } else if (e.touches.length === 1 && e.target === e.currentTarget) {
                const now = Date.now();
                if (now - lastTapRef.current < 280) {
                  setZoom(1);
                }
                lastTapRef.current = now;
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 2 && pinchStartRef.current) {
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const dist = Math.hypot(dx, dy);
                const ratio = dist / pinchStartRef.current.dist;

                const elSnap = pinchStartRef.current.element;
                if (elSnap) {
                  const minScale = Math.max(
                    3 / Math.max(1, elSnap.origWidthMm),
                    1.5 / Math.max(0.5, elSnap.origHeightMm)
                  );
                  const maxScale = Math.min(
                    widthMm / Math.max(1, elSnap.origWidthMm),
                    heightMm / Math.max(0.5, elSnap.origHeightMm)
                  );
                  const scale = Math.max(minScale, Math.min(maxScale, ratio));
                  const nextW = Number((elSnap.origWidthMm * scale).toFixed(1));
                  const nextH = Number((elSnap.origHeightMm * scale).toFixed(1));
                  const nextX = Math.max(
                    0,
                    Math.min(
                      widthMm - nextW,
                      Number(
                        (
                          elSnap.origXMm -
                          (nextW - elSnap.origWidthMm) / 2
                        ).toFixed(1)
                      )
                    )
                  );
                  const nextY = Math.max(
                    0,
                    Math.min(
                      heightMm - nextH,
                      Number(
                        (
                          elSnap.origYMm -
                          (nextH - elSnap.origHeightMm) / 2
                        ).toFixed(1)
                      )
                    )
                  );
                  const patch: Partial<CardElement> = {
                    widthMm: nextW,
                    heightMm: nextH,
                    xMm: nextX,
                    yMm: nextY,
                  };
                  if (elSnap.isText) {
                    patch.fontSizePt = Math.max(
                      5,
                      Math.min(
                        36,
                        Number((elSnap.origFontSizePt * scale).toFixed(1))
                      )
                    );
                  }
                  if (Math.abs(scale - 1) > 0.01) {
                    pinchStartRef.current.didResize = true;
                  }
                  updateElement(elSnap.id, patch, elSnap.side, {
                    skipHistory: true,
                  });
                } else {
                  const next = Math.max(
                    0.75,
                    Math.min(
                      2.0,
                      Number((pinchStartRef.current.zoom * ratio).toFixed(2))
                    )
                  );
                  setZoom(next);
                }
              }
            }}
            onTouchEnd={(e) => {
              if (e.touches.length < 2) {
                if (pinchStartRef.current?.didResize && dragSnapshotRef.current) {
                  const snap = dragSnapshotRef.current;
                  setUndoStack((prev) => [...prev.slice(-39), snap]);
                  setRedoStack([]);
                }
                dragSnapshotRef.current = null;
                pinchStartRef.current = null;
                setIsPinching(false);
              }
            }}
          >
            {/* Direct Front / Back Workspace Switcher (Desktop & Mobile) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 rounded-full border border-border bg-card p-1 shadow-xs"
            >
              <button
                type="button"
                onClick={() => {
                  setViewMode("front");
                  setActiveSide("front");
                  setSelectedId(null);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  activeSide === "front" && viewMode !== "both"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Page 1 · Front
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewMode("back");
                  setActiveSide("back");
                  setSelectedId(null);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  activeSide === "back" && viewMode !== "both"
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Page 2 · Back (QR)
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextSide = activeSide === "front" ? "back" : "front";
                  setViewMode(nextSide);
                  setActiveSide(nextSide);
                  setSelectedId(null);
                }}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                title={
                  activeSide === "front"
                    ? "Flip to Back Side (QR)"
                    : "Flip to Front Side"
                }
                aria-label="Flip card side"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            {(viewMode === "front" || viewMode === "both") && (
              <div
                className="space-y-1.5"
                onClick={(e) => {
                  if (viewMode === "both") {
                    e.stopPropagation();
                    setActiveSide("front");
                  }
                }}
              >
                {viewMode === "both" && (
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                      <span>Page 1 · Front Side</span>
                      {activeSide === "front" && (
                        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">
                          Active
                        </span>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setViewMode("front");
                        setActiveSide("front");
                        setSelectedId(null);
                      }}
                      className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                    >
                      Focus Front →
                    </button>
                  </div>
                )}
                <div
                  className={`shadow-xl transition-all ${
                    viewMode === "both" && activeSide === "front"
                      ? "ring-2 ring-primary"
                      : "ring-1 ring-black/5"
                  }`}
                >
                  <CardCanvas
                    design={frontDesign}
                    profile={profile}
                    qrSvg={qrSvg}
                    widthMm={widthMm}
                    heightMm={heightMm}
                    displayWidthPx={
                      viewMode === "both"
                        ? Math.round(displayWidthPx * 0.8)
                        : displayWidthPx
                    }
                    interactive
                    selectedElementId={
                      activeSide === "front" ? selectedId : null
                    }
                    showSafeMargins={showSafeMargins}
                    snapToGrid={snapToGrid}
                    isPinching={isPinching}
                    onSelectElement={(id) => {
                      setActiveSide("front");
                      setSelectedId(id);
                    }}
                    onDragStart={() => {
                      dragSnapshotRef.current = {
                        front: frontDesign,
                        back: backDesign,
                      };
                    }}
                    onDragEnd={(moved) => {
                      if (moved && dragSnapshotRef.current) {
                        const snap = dragSnapshotRef.current;
                        setUndoStack((prev) => [...prev.slice(-39), snap]);
                        setRedoStack([]);
                      }
                      dragSnapshotRef.current = null;
                    }}
                    onMoveElement={(id, xMm, yMm) =>
                      updateElement(id, { xMm, yMm }, "front", {
                        skipHistory: true,
                      })
                    }
                    onResizeElement={(id, patch) =>
                      updateElement(id, patch, "front", {
                        skipHistory: true,
                      })
                    }
                  />
                </div>
              </div>
            )}

            {(viewMode === "back" || viewMode === "both") && (
              <div
                className="space-y-1.5"
                onClick={(e) => {
                  if (viewMode === "both") {
                    e.stopPropagation();
                    setActiveSide("back");
                  }
                }}
              >
                {viewMode === "both" && (
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-muted-foreground">
                      <span>Page 2 · Back Side (Dynamic QR)</span>
                      {activeSide === "back" && (
                        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">
                          Active
                        </span>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setViewMode("back");
                        setActiveSide("back");
                        setSelectedId(null);
                      }}
                      className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                    >
                      Focus Back →
                    </button>
                  </div>
                )}
                <div
                  className={`shadow-xl transition-all ${
                    viewMode === "both" && activeSide === "back"
                      ? "ring-2 ring-primary"
                      : "ring-1 ring-black/5"
                  }`}
                >
                  <CardCanvas
                    design={backDesign}
                    profile={profile}
                    qrSvg={qrSvg}
                    widthMm={widthMm}
                    heightMm={heightMm}
                    displayWidthPx={
                      viewMode === "both"
                        ? Math.round(displayWidthPx * 0.8)
                        : displayWidthPx
                    }
                    interactive
                    selectedElementId={
                      activeSide === "back" ? selectedId : null
                    }
                    showSafeMargins={showSafeMargins}
                    snapToGrid={snapToGrid}
                    isPinching={isPinching}
                    onSelectElement={(id) => {
                      setActiveSide("back");
                      setSelectedId(id);
                    }}
                    onDragStart={() => {
                      dragSnapshotRef.current = {
                        front: frontDesign,
                        back: backDesign,
                      };
                    }}
                    onDragEnd={(moved) => {
                      if (moved && dragSnapshotRef.current) {
                        const snap = dragSnapshotRef.current;
                        setUndoStack((prev) => [...prev.slice(-39), snap]);
                        setRedoStack([]);
                      }
                      dragSnapshotRef.current = null;
                    }}
                    onMoveElement={(id, xMm, yMm) =>
                      updateElement(id, { xMm, yMm }, "back", {
                        skipHistory: true,
                      })
                    }
                    onResizeElement={(id, patch) =>
                      updateElement(id, patch, "back", {
                        skipHistory: true,
                      })
                    }
                  />
                </div>
              </div>
            )}

            {/* Same-Screen Live Edit Panel (Mobile & Tablet < xl) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-border bg-card p-3.5 shadow-sm xl:hidden"
            >
              {selectedElement ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Type className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="truncate text-xs font-semibold text-foreground">
                        Editing: {selectedElement.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {selectedElement.type === "customText" && (
                        <button
                          type="button"
                          onClick={() => removeElement(selectedElement.id)}
                          className="rounded px-2 py-1 text-[11px] font-medium text-destructive hover:bg-destructive/10 cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedId(null)}
                        className="rounded-md bg-secondary px-2.5 py-1 text-[11px] font-medium text-foreground hover:bg-secondary/80 cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  </div>

                  {isTextElement && (
                    <>
                      <div className="space-y-1">
                        <label className="text-[11px] font-medium text-muted-foreground">
                          Text
                        </label>
                        <Input
                          value={selectedElement.text ?? ""}
                          placeholder="Type here to update card live..."
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              text: e.target.value,
                            })
                          }
                          className="h-9 text-sm"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <select
                          value={selectedElement.fontFamily ?? "Inter"}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              fontFamily: e.target.value as CardFontFamily,
                            })
                          }
                          className="h-8 min-w-[120px] flex-1 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                          aria-label="Font family"
                        >
                          {FONT_OPTIONS.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>

                        <div className="flex h-8 items-center rounded-md border border-input bg-background">
                          <button
                            type="button"
                            onClick={() => scaleElement(selectedElement, -1)}
                            className="px-2 py-1 text-muted-foreground hover:text-foreground cursor-pointer"
                            aria-label="Decrease font size"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-1.5 font-mono text-xs text-foreground">
                            {selectedElement.fontSizePt ?? 9}pt
                          </span>
                          <button
                            type="button"
                            onClick={() => scaleElement(selectedElement, 1)}
                            className="px-2 py-1 text-muted-foreground hover:text-foreground cursor-pointer"
                            aria-label="Increase font size"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            updateElement(selectedElement.id, {
                              fontWeight:
                                selectedElement.fontWeight === "bold"
                                  ? "normal"
                                  : "bold",
                            })
                          }
                          className={`flex h-8 w-8 items-center justify-center rounded-md border cursor-pointer ${
                            selectedElement.fontWeight === "bold"
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-input bg-background text-muted-foreground"
                          }`}
                          aria-label="Toggle Bold"
                        >
                          <Bold className="h-3.5 w-3.5" />
                        </button>

                        <div className="flex h-8 items-center rounded-md border border-input bg-background p-0.5">
                          {(
                            [
                              ["left", AlignLeft],
                              ["center", AlignCenter],
                              ["right", AlignRight],
                            ] as const
                          ).map(([align, Icon]) => (
                            <button
                              key={align}
                              type="button"
                              onClick={() =>
                                updateElement(selectedElement.id, {
                                  align: align as TextAlignment,
                                })
                              }
                              className={`rounded p-1 cursor-pointer ${
                                (selectedElement.align ?? "left") === align
                                  ? "bg-primary text-primary-foreground"
                                  : "text-muted-foreground"
                              }`}
                              aria-label={`Align ${align}`}
                            >
                              <Icon className="h-3 w-3" />
                            </button>
                          ))}
                        </div>

                        <label className="flex h-8 items-center gap-1.5 rounded-md border border-input bg-background px-2 text-xs cursor-pointer">
                          <input
                            type="color"
                            value={
                              selectedElement.color ?? activeDesign.textColor
                            }
                            onChange={(e) =>
                              updateElement(selectedElement.id, {
                                color: e.target.value,
                              })
                            }
                            className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                          />
                          <span className="text-[11px] text-muted-foreground">
                            Color
                          </span>
                        </label>

                        <div className="flex h-8 items-center rounded-md border border-input bg-background p-0.5">
                          <button
                            type="button"
                            onClick={() => centerElement(selectedElement, "x")}
                            className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                            aria-label="Center horizontally"
                          >
                            <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => centerElement(selectedElement, "y")}
                            className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                            aria-label="Center vertically"
                          >
                            <AlignVerticalJustifyCenter className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {!isTextElement && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex h-8 items-center rounded-md border border-input bg-background">
                        <button
                          type="button"
                          onClick={() => scaleElement(selectedElement, -1)}
                          className="px-2 py-1 text-muted-foreground hover:text-foreground cursor-pointer"
                          aria-label="Shrink element"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-1.5 font-mono text-xs text-foreground">
                          {selectedElement.widthMm}×{selectedElement.heightMm}mm
                        </span>
                        <button
                          type="button"
                          onClick={() => scaleElement(selectedElement, 1)}
                          className="px-2 py-1 text-muted-foreground hover:text-foreground cursor-pointer"
                          aria-label="Enlarge element"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="flex h-8 items-center rounded-md border border-input bg-background p-0.5">
                        <button
                          type="button"
                          onClick={() => centerElement(selectedElement, "x")}
                          className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                          aria-label="Center horizontally"
                        >
                          <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => centerElement(selectedElement, "y")}
                          className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                          aria-label="Center vertically"
                        >
                          <AlignVerticalJustifyCenter className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {(selectedElement.type === "accentBar" ||
                    selectedElement.type === "divider" ||
                    selectedElement.type === "vectorShape") && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        Shape Color
                      </span>
                      <input
                        type="color"
                        value={
                          selectedElement.backgroundColor ??
                          activeDesign.accentColor
                        }
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            backgroundColor: e.target.value,
                          })
                        }
                        className="h-8 w-12 cursor-pointer rounded border border-input bg-transparent"
                      />
                    </div>
                  )}

                  {selectedElement.type === "iconBadge" && (
                    <div className="flex items-center justify-between gap-4">
                      <label className="flex items-center gap-2 text-xs text-muted-foreground">
                        Badge
                        <input
                          type="color"
                          value={
                            selectedElement.backgroundColor ??
                            activeDesign.accentColor
                          }
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              backgroundColor: e.target.value,
                            })
                          }
                          className="h-7 w-10 cursor-pointer rounded border border-input bg-transparent"
                        />
                      </label>
                      <label className="flex items-center gap-2 text-xs text-muted-foreground">
                        Icon
                        <input
                          type="color"
                          value={selectedElement.iconColor ?? "#FFFFFF"}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              iconColor: e.target.value,
                            })
                          }
                          className="h-7 w-10 cursor-pointer rounded border border-input bg-transparent"
                        />
                      </label>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-muted-foreground">
                    Tap any text or element on the card to edit it live
                  </p>
                  <div className="flex items-center gap-1.5">
                    <label className="flex h-7 items-center gap-1 rounded border border-input bg-background px-2 text-[11px] cursor-pointer">
                      <input
                        type="color"
                        value={activeDesign.backgroundColor}
                        onChange={(e) =>
                          updateSideDesign((prev) => ({
                            ...prev,
                            backgroundColor: e.target.value,
                          }))
                        }
                        className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <span>Bg</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setSnapToGrid((s) => !s)}
                      className={`h-7 rounded border px-2 text-[11px] font-medium cursor-pointer ${
                        snapToGrid
                          ? "border-brand-accent text-brand-accent bg-brand-accent/5"
                          : "border-border text-muted-foreground"
                      }`}
                    >
                      Snap
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSafeMargins((s) => !s)}
                      className={`h-7 rounded border px-2 text-[11px] font-medium cursor-pointer ${
                        showSafeMargins
                          ? "border-brand-accent text-brand-accent bg-brand-accent/5"
                          : "border-border text-muted-foreground"
                      }`}
                    >
                      Margins
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Page Thumbnail Strip (Desktop) */}
          <div className="hidden lg:flex h-24 shrink-0 items-center justify-between gap-4 border-t border-border bg-card px-4">
            <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
              Page {activeSide === "front" ? "1" : "2"} of 2 · {widthMm}×{heightMm}mm
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setViewMode("front");
                  setActiveSide("front");
                  setSelectedId(null);
                }}
                className="flex flex-col items-center gap-1 cursor-pointer group"
              >
                <div
                  className={`overflow-hidden rounded border transition-all ${
                    activeSide === "front" && viewMode !== "both"
                      ? "border-primary ring-2 ring-primary/40"
                      : "border-border opacity-80 group-hover:opacity-100"
                  }`}
                >
                  <CardCanvas
                    design={frontDesign}
                    profile={profile}
                    qrSvg={qrSvg}
                    widthMm={widthMm}
                    heightMm={heightMm}
                    displayWidthPx={86}
                    interactive={false}
                    showSafeMargins={false}
                    snapToGrid={false}
                  />
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">
                  Page 1 · Front
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setViewMode("back");
                  setActiveSide("back");
                  setSelectedId(null);
                }}
                className="flex flex-col items-center gap-1 cursor-pointer group"
              >
                <div
                  className={`overflow-hidden rounded border transition-all ${
                    activeSide === "back" && viewMode !== "both"
                      ? "border-primary ring-2 ring-primary/40"
                      : "border-border opacity-80 group-hover:opacity-100"
                  }`}
                >
                  <CardCanvas
                    design={backDesign}
                    profile={profile}
                    qrSvg={qrSvg}
                    widthMm={widthMm}
                    heightMm={heightMm}
                    displayWidthPx={86}
                    interactive={false}
                    showSafeMargins={false}
                    snapToGrid={false}
                  />
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">
                  Page 2 · Back (QR)
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-md border border-border bg-background p-0.5">
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))
                }
                className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                title="Zoom out"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="rounded px-2 py-0.5 font-mono text-[11px] text-foreground hover:bg-secondary cursor-pointer"
                title="Reset zoom to 100%"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))
                }
                className="rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                title="Zoom in"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Mobile Bottom Pill Bar (Templates & Tools / Page Counter / Front & Back) */}
          {mobileSheet === "none" && (
            <div className="pointer-events-none fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSheet("tools")}
                className="pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-lg active:scale-95 transition-transform cursor-pointer"
                aria-label="Open Templates and Tools"
              >
                <LayoutGrid className="h-4 w-4 text-primary" />
                <span>Templates</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileSheet("pages")}
                className="pointer-events-auto rounded-full border border-border bg-card/95 px-3 py-1 font-mono text-[11px] font-medium text-muted-foreground shadow-sm backdrop-blur active:scale-95 transition-transform cursor-pointer"
                aria-label="Open Pages Switcher"
              >
                Page {activeSide === "front" ? "1" : "2"}/2
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextSide = activeSide === "front" ? "back" : "front";
                  setViewMode(nextSide);
                  setActiveSide(nextSide);
                  setSelectedId(null);
                }}
                className="pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-lg active:scale-95 transition-transform cursor-pointer"
                aria-label={
                  activeSide === "front"
                    ? "Switch to Back Side (QR)"
                    : "Switch to Front Side"
                }
              >
                <RefreshCw className="h-4 w-4 text-primary" />
                <span>
                  {activeSide === "front" ? "Back (QR)" : "Front Side"}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* RIGHT COLLAPSIBLE INSPECTOR */}
        {inspectorOpen && (
          <aside className="hidden w-[272px] shrink-0 overflow-y-auto border-l border-border bg-card p-4 xl:block">
            {selectedElement ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      {selectedElement.label}
                    </h3>
                    <p className="font-mono text-[10px] uppercase text-muted-foreground">
                      {activeSide} · {selectedElement.type}
                    </p>
                  </div>
                  {selectedElement.type === "customText" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeElement(selectedElement.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  )}
                </div>

                {isTextElement && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">
                        Text Content (optional override)
                      </label>
                      <Input
                        value={selectedElement.text ?? ""}
                        placeholder="Uses live profile field"
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            text: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">
                        Font Family
                      </label>
                      <select
                        value={selectedElement.fontFamily ?? "Inter"}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            fontFamily: e.target.value as CardFontFamily,
                          })
                        }
                        className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs text-foreground"
                      >
                        {FONT_OPTIONS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">
                          Size (pt)
                        </label>
                        <Input
                          type="number"
                          min={5}
                          max={36}
                          step={0.5}
                          value={selectedElement.fontSizePt ?? 9}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              fontSizePt: Number(e.target.value) || 9,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">
                          Weight
                        </label>
                        <select
                          value={selectedElement.fontWeight ?? "normal"}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              fontWeight:
                                e.target.value as CardElement["fontWeight"],
                            })
                          }
                          className="h-9 w-full rounded-lg border border-input bg-card px-2 text-xs text-foreground"
                        >
                          <option value="normal">Normal</option>
                          <option value="medium">Medium</option>
                          <option value="semibold">Semibold</option>
                          <option value="bold">Bold</option>
                        </select>
                      </div>
                    </div>

                    <ColorControl
                      label="Text Color"
                      value={selectedElement.color ?? activeDesign.textColor}
                      onChange={(color) =>
                        updateElement(selectedElement.id, { color })
                      }
                    />
                  </>
                )}

                {(selectedElement.type === "accentBar" ||
                  selectedElement.type === "divider" ||
                  selectedElement.type === "vectorShape") && (
                  <ColorControl
                    label="Shape Fill Color"
                    value={
                      selectedElement.backgroundColor ?? activeDesign.accentColor
                    }
                    onChange={(backgroundColor) =>
                      updateElement(selectedElement.id, { backgroundColor })
                    }
                  />
                )}

                {selectedElement.type === "iconBadge" && (
                  <div className="space-y-4">
                    <ColorControl
                      label="Badge Color"
                      value={
                        selectedElement.backgroundColor ??
                        activeDesign.accentColor
                      }
                      onChange={(backgroundColor) =>
                        updateElement(selectedElement.id, { backgroundColor })
                      }
                    />
                    <ColorControl
                      label="Icon Color"
                      value={selectedElement.iconColor ?? "#FFFFFF"}
                      onChange={(iconColor) =>
                        updateElement(selectedElement.id, { iconColor })
                      }
                    />
                  </div>
                )}

                {/* Position & Size */}
                <div className="space-y-2 border-t border-border pt-3">
                  <p className="text-xs font-semibold text-foreground">
                    Position &amp; Size (mm)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        X (mm)
                      </label>
                      <Input
                        type="number"
                        step={0.5}
                        value={selectedElement.xMm}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            xMm: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Y (mm)
                      </label>
                      <Input
                        type="number"
                        step={0.5}
                        value={selectedElement.yMm}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            yMm: Number(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Width (mm)
                      </label>
                      <Input
                        type="number"
                        min={1}
                        step={0.5}
                        value={selectedElement.widthMm}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            widthMm: Math.max(1, Number(e.target.value)),
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Height (mm)
                      </label>
                      <Input
                        type="number"
                        min={0.5}
                        step={0.5}
                        value={selectedElement.heightMm}
                        onChange={(e) =>
                          updateElement(selectedElement.id, {
                            heightMm: Math.max(0.5, Number(e.target.value)),
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="border-b border-border pb-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {activeSide === "front" ? "Front" : "Back"} Background
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Solid color, linear gradient &amp; dimensions
                  </p>
                </div>

                <div className="grid grid-cols-2 rounded-lg border border-border bg-background p-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateSideDesign((prev) => ({
                        ...prev,
                        backgroundType: "solid",
                      }))
                    }
                    className={`rounded-md py-1.5 text-xs font-medium cursor-pointer ${
                      (activeDesign.backgroundType ?? "solid") === "solid"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    Solid Color
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSideDesign((prev) => ({
                        ...prev,
                        backgroundType: "gradient",
                        gradient: prev.gradient ?? {
                          from: prev.backgroundColor,
                          to: prev.accentColor,
                          angleDeg: 135,
                        },
                      }))
                    }
                    className={`rounded-md py-1.5 text-xs font-medium cursor-pointer ${
                      activeDesign.backgroundType === "gradient"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    Gradient
                  </button>
                </div>

                {(activeDesign.backgroundType ?? "solid") === "solid" ? (
                  <ColorControl
                    label="Background Color"
                    value={activeDesign.backgroundColor}
                    onChange={(backgroundColor) =>
                      updateSideDesign((prev) => ({ ...prev, backgroundColor }))
                    }
                  />
                ) : (
                  <div className="space-y-4">
                    <ColorControl
                      label="Gradient Start"
                      value={
                        activeDesign.gradient?.from ??
                        activeDesign.backgroundColor
                      }
                      onChange={(from) =>
                        updateSideDesign((prev) => ({
                          ...prev,
                          gradient: {
                            from,
                            to: prev.gradient?.to ?? prev.accentColor,
                            angleDeg: prev.gradient?.angleDeg ?? 135,
                          },
                        }))
                      }
                    />
                    <ColorControl
                      label="Gradient End"
                      value={
                        activeDesign.gradient?.to ?? activeDesign.accentColor
                      }
                      onChange={(to) =>
                        updateSideDesign((prev) => ({
                          ...prev,
                          gradient: {
                            from: prev.gradient?.from ?? prev.backgroundColor,
                            to,
                            angleDeg: prev.gradient?.angleDeg ?? 135,
                          },
                        }))
                      }
                    />
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">
                        Gradient Angle
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {GRADIENT_ANGLES.map((deg) => (
                          <button
                            key={deg}
                            type="button"
                            onClick={() =>
                              updateSideDesign((prev) => ({
                                ...prev,
                                gradient: {
                                  from:
                                    prev.gradient?.from ?? prev.backgroundColor,
                                  to: prev.gradient?.to ?? prev.accentColor,
                                  angleDeg: deg,
                                },
                              }))
                            }
                            className={`rounded border px-2.5 py-1 font-mono text-[11px] cursor-pointer ${
                              (activeDesign.gradient?.angleDeg ?? 135) === deg
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-background text-muted-foreground"
                            }`}
                          >
                            {deg}°
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-2 border-t border-border pt-3">
                  <p className="text-xs font-semibold text-foreground">
                    Physical Dimensions (mm)
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Width
                      </label>
                      <Input
                        type="number"
                        step={0.5}
                        value={widthMm}
                        onChange={(e) => setWidthMm(Number(e.target.value) || 89)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Height
                      </label>
                      <Input
                        type="number"
                        step={0.5}
                        value={heightMm}
                        onChange={(e) =>
                          setHeightMm(Number(e.target.value) || 51)
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Bleed
                      </label>
                      <Input
                        type="number"
                        step={0.5}
                        value={bleedMm}
                        onChange={(e) => setBleedMm(Number(e.target.value) || 3)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* MOBILE SHEET 1: Tools (Templates / Elements / Backdrop / Inspect) */}
      {mobileSheet === "tools" && (
        <div className="fixed inset-0 top-16 z-50 flex flex-col bg-card text-foreground lg:hidden">
          <div className="flex-1 overflow-y-auto">
            {mobileTab === "templates" && (
              <div className="flex flex-col">
                <div className="sticky top-0 z-10 space-y-2.5 border-b border-border bg-card/95 p-3.5 backdrop-blur">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={templateSearch}
                      onChange={(e) => setTemplateSearch(e.target.value)}
                      placeholder="Search Templates..."
                      className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </div>
                  <select
                    value={templateCategory}
                    onChange={(e) => setTemplateCategory(e.target.value)}
                    className="h-8 w-full rounded-md border border-input bg-background px-2.5 text-xs font-medium text-foreground"
                    aria-label="Filter template category"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === "ALL"
                          ? `All Templates (${templates.length})`
                          : cat.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3 p-3.5">
                  {filteredTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        applyTemplate(tpl);
                        setMobileSheet("none");
                      }}
                      className="flex flex-col items-start overflow-hidden rounded-lg border border-border bg-background text-left shadow-xs active:scale-[0.98] transition-transform cursor-pointer"
                    >
                      <div className="flex w-full items-center justify-center bg-muted/30 p-1">
                        <CardCanvas
                          design={tpl.frontConfig}
                          profile={profile}
                          qrSvg={qrSvg}
                          widthMm={widthMm}
                          heightMm={heightMm}
                          displayWidthPx={Math.max(
                            130,
                            Math.floor((viewportWidth - 52) / 2)
                          )}
                          interactive={false}
                          showSafeMargins={false}
                          snapToGrid={false}
                        />
                      </div>
                      <div className="w-full truncate border-t border-border bg-card px-2 py-1.5 text-[11px] font-medium text-foreground">
                        {tpl.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mobileTab === "elements" && (
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {activeSide} Layers
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      addCustomTextElement();
                      setMobileSheet("none");
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Text
                  </Button>
                </div>
                <div className="space-y-2">
                  {activeDesign.elements.map((el) => (
                    <div
                      key={el.id}
                      onClick={() => {
                        setSelectedId(el.id);
                        setMobileSheet("none");
                      }}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-xs cursor-pointer ${
                        selectedId === el.id
                          ? "border-primary bg-primary/10 font-semibold"
                          : "border-border bg-background"
                      }`}
                    >
                      <span className="truncate">{el.label}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateElement(el.id, { visible: !el.visible });
                        }}
                        className="p-1 text-muted-foreground"
                      >
                        {el.visible ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {mobileTab === "backdrop" && (
              <div className="space-y-4 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {activeSide} Side Backdrop
                </p>
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted/40 p-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateSideDesign((prev) => ({
                        ...prev,
                        backgroundType: "solid",
                      }))
                    }
                    className={`rounded-md py-2 text-xs font-medium cursor-pointer ${
                      (activeDesign.backgroundType ?? "solid") === "solid"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    Solid Color
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSideDesign((prev) => ({
                        ...prev,
                        backgroundType: "gradient",
                        gradient: prev.gradient ?? {
                          from: prev.backgroundColor,
                          to: prev.accentColor,
                          angleDeg: 135,
                        },
                      }))
                    }
                    className={`rounded-md py-2 text-xs font-medium cursor-pointer ${
                      activeDesign.backgroundType === "gradient"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    Gradient
                  </button>
                </div>

                {(activeDesign.backgroundType ?? "solid") === "solid" ? (
                  <ColorControl
                    label="Background Color"
                    value={activeDesign.backgroundColor}
                    onChange={(backgroundColor) =>
                      updateSideDesign((prev) => ({ ...prev, backgroundColor }))
                    }
                  />
                ) : (
                  <div className="space-y-4">
                    <ColorControl
                      label="Gradient Start"
                      value={
                        activeDesign.gradient?.from ??
                        activeDesign.backgroundColor
                      }
                      onChange={(from) =>
                        updateSideDesign((prev) => ({
                          ...prev,
                          gradient: {
                            from,
                            to: prev.gradient?.to ?? prev.accentColor,
                            angleDeg: prev.gradient?.angleDeg ?? 135,
                          },
                        }))
                      }
                    />
                    <ColorControl
                      label="Gradient End"
                      value={
                        activeDesign.gradient?.to ?? activeDesign.accentColor
                      }
                      onChange={(to) =>
                        updateSideDesign((prev) => ({
                          ...prev,
                          gradient: {
                            from: prev.gradient?.from ?? prev.backgroundColor,
                            to,
                            angleDeg: prev.gradient?.angleDeg ?? 135,
                          },
                        }))
                      }
                    />
                  </div>
                )}
              </div>
            )}

            {mobileTab === "inspect" && (
              <div className="space-y-4 p-4">
                {selectedElement ? (
                  <>
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <div>
                        <h3 className="text-sm font-semibold">
                          {selectedElement.label}
                        </h3>
                        <p className="font-mono text-[10px] uppercase text-muted-foreground">
                          {activeSide} · {selectedElement.type}
                        </p>
                      </div>
                      {selectedElement.type === "customText" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            removeElement(selectedElement.id);
                            setMobileSheet("none");
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                    {isTextElement && (
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-xs font-medium">
                            Text Content
                          </label>
                          <Input
                            value={selectedElement.text ?? ""}
                            placeholder="Uses live profile field"
                            onChange={(e) =>
                              updateElement(selectedElement.id, {
                                text: e.target.value,
                              })
                            }
                          />
                        </div>
                        <ColorControl
                          label="Text Color"
                          value={selectedElement.color ?? activeDesign.textColor}
                          onChange={(color) =>
                            updateElement(selectedElement.id, { color })
                          }
                        />
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2 border-t border-border pt-3">
                      <div className="space-y-1">
                        <label className="text-[11px] text-muted-foreground">
                          X (mm)
                        </label>
                        <Input
                          type="number"
                          step={0.5}
                          value={selectedElement.xMm}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              xMm: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] text-muted-foreground">
                          Y (mm)
                        </label>
                        <Input
                          type="number"
                          step={0.5}
                          value={selectedElement.yMm}
                          onChange={(e) =>
                            updateElement(selectedElement.id, {
                              yMm: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    Tap any element on the card canvas first to edit its text
                    and coordinates here.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Mobile Tools Bottom Navigation Bar */}
          <div className="flex h-16 shrink-0 items-center justify-around border-t border-border bg-card px-2">
            <button
              type="button"
              onClick={() => setMobileSheet("none")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/60 text-foreground cursor-pointer"
              aria-label="Close tools"
            >
              <X className="h-4 w-4" />
            </button>
            {(
              [
                ["templates", "Templates", LayoutTemplate],
                ["elements", "Elements", Layers],
                ["backdrop", "Backdrop", Palette],
                ["inspect", "Inspect", SlidersHorizontal],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMobileTab(key)}
                className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] font-medium cursor-pointer ${
                  mobileTab === key
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MOBILE SHEET 2: Pages Switcher (Page 1 Front / Page 2 Back QR) */}
      {mobileSheet === "pages" && (
        <div className="fixed inset-0 top-16 z-50 flex flex-col bg-card text-foreground lg:hidden">
          <div className="flex-1 overflow-y-auto p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Card Pages ({widthMm}×{heightMm}mm)
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  setViewMode("front");
                  setActiveSide("front");
                  setSelectedId(null);
                  setMobileSheet("none");
                }}
                className={`flex flex-col items-center overflow-hidden rounded-xl border p-2 transition-all cursor-pointer ${
                  activeSide === "front" && viewMode !== "both"
                    ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                    : "border-border bg-background"
                }`}
              >
                <CardCanvas
                  design={frontDesign}
                  profile={profile}
                  qrSvg={qrSvg}
                  widthMm={widthMm}
                  heightMm={heightMm}
                  displayWidthPx={Math.max(
                    130,
                    Math.floor((viewportWidth - 64) / 2)
                  )}
                  interactive={false}
                  showSafeMargins={false}
                  snapToGrid={false}
                />
                <span className="mt-2 text-xs font-semibold">
                  Page 1 · Front
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setViewMode("back");
                  setActiveSide("back");
                  setSelectedId(null);
                  setMobileSheet("none");
                }}
                className={`flex flex-col items-center overflow-hidden rounded-xl border p-2 transition-all cursor-pointer ${
                  activeSide === "back" && viewMode !== "both"
                    ? "border-primary ring-2 ring-primary/30 bg-primary/5"
                    : "border-border bg-background"
                }`}
              >
                <CardCanvas
                  design={backDesign}
                  profile={profile}
                  qrSvg={qrSvg}
                  widthMm={widthMm}
                  heightMm={heightMm}
                  displayWidthPx={Math.max(
                    130,
                    Math.floor((viewportWidth - 64) / 2)
                  )}
                  interactive={false}
                  showSafeMargins={false}
                  snapToGrid={false}
                />
                <span className="mt-2 text-xs font-semibold">
                  Page 2 · Back (QR)
                </span>
              </button>
            </div>
          </div>

          <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-t border-border bg-card px-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setViewMode("both");
                  setMobileSheet("none");
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  viewMode === "both"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                Both Sides
              </button>
              <button
                type="button"
                onClick={() => setSnapToGrid((s) => !s)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  snapToGrid
                    ? "border-brand-accent text-brand-accent"
                    : "border-border text-muted-foreground"
                }`}
              >
                Snap
              </button>
              <button
                type="button"
                onClick={() => setShowSafeMargins((s) => !s)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  showSafeMargins
                    ? "border-brand-accent text-brand-accent"
                    : "border-border text-muted-foreground"
                }`}
              >
                Margins
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMobileSheet("none")}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/60 text-foreground cursor-pointer"
              aria-label="Close pages switcher"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
