"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CreditCard,
  PlusSquare,
  UserCircle,
  Settings,
  X,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const REPLAY_TOUR_EVENT = "ss40:replay-tour";

const TOUR_STEPS = [
  {
    module: "overview",
    href: "/dashboard",
    title: "Overview",
    description:
      "See your total cards, active digital profiles, and jump straight back into your recent visiting cards.",
    icon: LayoutDashboard,
  },
  {
    module: "cards",
    href: "/dashboard/cards",
    title: "My Cards",
    description:
      "Manage all your visiting cards—edit designs, duplicate layouts, publish live QR links, and download print PDFs.",
    icon: CreditCard,
  },
  {
    module: "create",
    href: "/dashboard/cards/create",
    title: "Create Card",
    description:
      "Choose from 71 visiting card templates and customize both the Front and Back (QR) sides in the studio.",
    icon: PlusSquare,
  },
  {
    module: "profile",
    href: "/dashboard/profile",
    title: "Profile",
    description:
      "Add your photo, company logo, contact numbers, and social links once—every published QR card updates automatically.",
    icon: UserCircle,
  },
  {
    module: "settings",
    href: "/dashboard/settings",
    title: "Settings",
    description:
      "Manage your password, replay this tour anytime, or sign out of your SS40 Card Studio session.",
    icon: Settings,
  },
] as const;

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function StudioTour({ userId }: { userId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const isStudioEditor =
    pathname.startsWith("/dashboard/cards/") && pathname.endsWith("/edit");

  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  const storageKey = `ss40-studio-tour-v1:${userId}`;

  function goToStep(nextIndex: number) {
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, nextIndex));
    setStepIndex(clamped);
    const targetHref = TOUR_STEPS[clamped].href;
    if (pathname !== targetHref) {
      router.push(targetHref);
    }
  }

  useEffect(() => {
    if (isStudioEditor) return;
    try {
      const done = localStorage.getItem(storageKey);
      if (!done) {
        const timer = setTimeout(() => {
          setOpen(true);
          if (pathname !== "/dashboard") {
            router.push("/dashboard");
          }
        }, 450);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage access errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, isStudioEditor]);

  useEffect(() => {
    const onReplay = () => {
      setStepIndex(0);
      setOpen(true);
      router.push(TOUR_STEPS[0].href);
    };
    window.addEventListener(REPLAY_TOUR_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_TOUR_EVENT, onReplay);
  }, [router]);

  function completeTour(returnHome = false) {
    setOpen(false);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage access errors
    }
    if (returnHome && pathname !== "/dashboard") {
      router.push("/dashboard");
    }
  }

  useEffect(() => {
    if (!open) return;

    const measure = () => {
      setIsMobile(window.innerWidth < 1024);
      const currentModule = TOUR_STEPS[stepIndex].module;
      const candidates = Array.from(
        document.querySelectorAll<HTMLElement>(
          `[data-tour-module="${currentModule}"]`
        )
      );
      const visible = candidates.find((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });
      if (visible) {
        const r = visible.getBoundingClientRect();
        setTargetRect({
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height,
        });
      } else {
        setTargetRect(null);
      }
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open, stepIndex, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        completeTour(false);
      } else if (e.key === "ArrowRight") {
        if (stepIndex < TOUR_STEPS.length - 1) {
          goToStep(stepIndex + 1);
        } else {
          completeTour(true);
        }
      } else if (e.key === "ArrowLeft" && stepIndex > 0) {
        goToStep(stepIndex - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, stepIndex]);

  if (!open || isStudioEditor) return null;

  const step = TOUR_STEPS[stepIndex];
  const Icon = step.icon;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  // Position tour popover next to sidebar item on desktop, or cleanly above bottom nav on mobile
  const popoverStyle: React.CSSProperties =
    !isMobile && targetRect
      ? {
          top: Math.max(
            76,
            Math.min(window.innerHeight - 250, targetRect.top - 12)
          ),
          left: targetRect.left + targetRect.width + 16,
        }
      : {};

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="SS40 Card Studio Tour"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
        onClick={() => completeTour(false)}
      />

      {/* Spotlight Ring around Active Navigation Module */}
      {targetRect && (
        <div
          className="pointer-events-none fixed z-50 rounded-xl border-2 border-[#ffc46b] ring-4 ring-[#1f45d8]/50 transition-all duration-300"
          style={{
            top: targetRect.top - 4,
            left: targetRect.left - 4,
            width: targetRect.width + 8,
            height: targetRect.height + 8,
          }}
        />
      )}

      {/* Tour Card */}
      <div
        style={popoverStyle}
        className="fixed inset-x-4 bottom-20 z-[51] mx-auto w-auto max-w-sm rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-2xl lg:inset-x-auto lg:bottom-auto lg:mx-0 lg:w-[340px]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-primary">
            Step {stepIndex + 1} of {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={() => completeTour(false)}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
          >
            <span>Skip Tour</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-foreground">
              {step.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
              {step.description}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-3.5">
          {/* Progress Dots */}
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((s, idx) => (
              <button
                key={s.module}
                type="button"
                onClick={() => goToStep(idx)}
                aria-label={`Go to ${s.title}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === stepIndex
                    ? "w-5 bg-primary"
                    : "w-2 bg-border hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {stepIndex > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => goToStep(stepIndex - 1)}
                className="h-8 px-2.5 text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (isLast) {
                  completeTour(true);
                } else {
                  goToStep(stepIndex + 1);
                }
              }}
              className="h-8 px-3 text-xs"
            >
              <span>{isLast ? "Get Started" : "Next"}</span>
              {!isLast && <ArrowRight className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

