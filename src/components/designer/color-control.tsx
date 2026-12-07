"use client";

import { Input } from "@/components/ui/input";

const STUDIO_SWATCHES = [
  "#0F172A",
  "#1E293B",
  "#FFFFFF",
  "#F8FAFC",
  "#2563EB",
  "#0F766E",
  "#D4AF37",
  "#B45309",
  "#DC2626",
  "#06B6D4",
];

interface ColorControlProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

export function ColorControl({ label, value, onChange }: ColorControlProps) {
  const safeHex = /^#[0-9A-Fa-f]{6}$/.test(value) ? value : "#0F172A";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-foreground">{label}</label>
        <span className="font-mono text-[11px] uppercase text-muted-foreground">
          {safeHex}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="color"
          value={safeHex}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          aria-label={label}
          className="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-input bg-card p-0.5"
        />
        <Input
          value={value}
          onChange={(e) => {
            const v = e.target.value;
            onChange(v);
          }}
          placeholder="#0F172A"
          className="h-9 font-mono text-xs uppercase"
          maxLength={7}
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {STUDIO_SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            onClick={() => onChange(swatch)}
            title={swatch}
            className="h-5 w-5 rounded border border-border transition-transform hover:scale-110 cursor-pointer"
            style={{ backgroundColor: swatch }}
          />
        ))}
      </div>
    </div>
  );
}

