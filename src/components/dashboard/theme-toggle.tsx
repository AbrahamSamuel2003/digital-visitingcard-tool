"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  STUDIO_THEME_STORAGE_KEY,
  toggleThemeWithTransition,
} from "@/lib/theme";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STUDIO_THEME_STORAGE_KEY);
    const shouldBeDark = saved === "dark";
    setIsDark(shouldBeDark);
    document.documentElement.classList.toggle("dark", shouldBeDark);

    // Ensure dark mode only applies to authenticated studio pages
    return () => {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.remove("theme-transitioning");
    };
  }, []);

  function handleToggle(e: MouseEvent<HTMLButtonElement>) {
    void toggleThemeWithTransition(e, isDark, setIsDark);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="h-9 gap-1.5 px-2.5 sm:px-3"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-400" />
      ) : (
        <Moon className="h-4 w-4 text-foreground" />
      )}
      <span className="hidden sm:inline text-xs font-semibold">
        {isDark ? "Light" : "Dark"}
      </span>
    </Button>
  );
}

