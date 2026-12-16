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
  const vw = Math.max(window.innerWidth, document.documentElement.clientWidth);
  const vh = Math.max(window.innerHeight, document.documentElement.clientHeight);
  const endRadius =
    Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.05;

  // Disable CSS transitions & backdrop-blur before capturing the old snapshot
  document.documentElement.classList.add("theme-transitioning");

  const transition = doc.startViewTransition(() => {
    flushSync(() => {
      applyTheme();
    });
  });

  try {
    await transition.ready;
    const anim = document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 420,
        easing: "cubic-bezier(0.4, 0, 0.2, 1)",
        fill: "forwards",
        pseudoElement: "::view-transition-new(root)",
      }
    );
    await Promise.all([anim.finished, transition.finished]);
  } catch {
    // Ignore AbortError if a rapid second click cancels the active view transition.
  } finally {
    if (transitionId === activeTransitionId) {
      document.documentElement.classList.remove("theme-transitioning");
    }
  }
}
