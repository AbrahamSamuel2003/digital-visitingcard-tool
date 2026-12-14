import type { MouseEvent } from "react";
import { flushSync } from "react-dom";

export const STUDIO_THEME_STORAGE_KEY = "ss40-studio-theme";

type ViewTransitionDoc = Document & {
  startViewTransition?: (updateCallback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

function resolveOrigin(event?: MouseEvent<HTMLElement>): { x: number; y: number } {
  if (event) {
    if (event.clientX !== 0 || event.clientY !== 0) {
      return { x: event.clientX, y: event.clientY };
    }
    const rect = event.currentTarget?.getBoundingClientRect();
    if (rect) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

let activeTransitionId = 0;

/**
 * Toggles post-login dark mode using the View Transitions API with a circular
 * clip-path reveal expanding outward from the clicked button coordinates.
 */
export async function toggleThemeWithTransition(
  event: MouseEvent<HTMLElement> | undefined,
  currentIsDark: boolean,
  setIsDarkMode: (next: boolean) => void
): Promise<void> {
  const nextIsDark = !currentIsDark;

  const applyTheme = () => {
    document.documentElement.classList.toggle("dark", nextIsDark);
    localStorage.setItem(STUDIO_THEME_STORAGE_KEY, nextIsDark ? "dark" : "light");
    setIsDarkMode(nextIsDark);
  };

  if (typeof document === "undefined" || typeof window === "undefined") {
    return;
  }

  const doc = document as ViewTransitionDoc;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!doc.startViewTransition || prefersReducedMotion) {
    applyTheme();
    return;
  }

  const transitionId = ++activeTransitionId;
  const { x, y } = resolveOrigin(event);
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = doc.startViewTransition(() => {
    document.documentElement.classList.add("theme-transitioning");
    flushSync(() => {
      applyTheme();
    });
  });

  try {
    await transition.ready;
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 500,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        pseudoElement: "::view-transition-new(root)",
      }
    );
    await transition.finished;
  } catch {
    // Ignore AbortError if a rapid second click cancels the active view transition.
  } finally {
    if (transitionId === activeTransitionId) {
      document.documentElement.classList.remove("theme-transitioning");
    }
  }
}

