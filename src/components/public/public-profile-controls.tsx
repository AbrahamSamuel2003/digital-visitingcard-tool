"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { toast } from "sonner";

async function shareProfile(fullName: string, role?: string | null) {
  const url = typeof window !== "undefined" ? window.location.href : "";
  const title = fullName;
  const text = role ? `${fullName} · ${role}` : fullName;

  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title, text, url });
      return;
    }
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") return;
  }

  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    toast.success("Profile link copied");
  } catch {
    toast.error("Copy the link from your address bar");
  }
}

export function PublicProfileHeaderShare({
  fullName,
  role,
}: {
  fullName: string;
  role?: string | null;
}) {
  return (
    <button
      type="button"
      onClick={() => void shareProfile(fullName, role)}
      aria-label="Share this profile"
      className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-full border border-white/35 bg-white/15 text-white transition-colors hover:bg-white/25 cursor-pointer"
    >
      <Share2 className="h-[18px] w-[18px]" />
    </button>
  );
}

export function PublicProfileActions({
  publicId,
  fullName,
  role,
}: {
  publicId: string;
  fullName: string;
  role?: string | null;
}) {
  const saveRef = useRef<HTMLAnchorElement>(null);
  const [showDock, setShowDock] = useState(false);

  useEffect(() => {
    const node = saveRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowDock(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const vcardUrl = `/api/public/card/${publicId}/vcard`;

  return (
    <>
      <div className="grid grid-cols-[1.6fr_1fr] gap-3">
        <a
          ref={saveRef}
          href={vcardUrl}
          download
          onClick={() =>
            toast.success("Contact file ready. Open it to add to your phone.")
          }
          className="flex h-[54px] items-center justify-center gap-2.5 rounded-[16px] bg-[#1f45d8] text-[15.5px] font-extrabold text-white transition-all hover:bg-[#1736a8] active:scale-[0.98]"
        >
          <Download className="h-5 w-5" />
          <span>Save Contact</span>
        </a>

        <button
          type="button"
          onClick={() => void shareProfile(fullName, role)}
          className="flex h-[54px] items-center justify-center gap-2.5 rounded-[16px] border-2 border-[#e2dccd] bg-white text-[15.5px] font-extrabold text-[#101a45] transition-all hover:border-[#1f45d8] active:scale-[0.98] cursor-pointer"
        >
          <Share2 className="h-5 w-5" />
          <span>Share</span>
        </button>
      </div>

      {/* Sticky Save Bar on mobile after the top button scrolls away */}
      <div
        className={`fixed inset-x-0 bottom-0 z-20 border-t border-[#e2dccd] bg-white/95 px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] md:hidden ${
          showDock ? "translate-y-0" : "translate-y-[115%]"
        }`}
      >
        <a
          href={vcardUrl}
          download
          onClick={() =>
            toast.success("Contact file ready. Open it to add to your phone.")
          }
          className="mx-auto flex h-[54px] max-w-[480px] items-center justify-center gap-2.5 rounded-[16px] bg-[#1f45d8] text-[15.5px] font-extrabold text-white transition-all hover:bg-[#1736a8] active:scale-[0.98]"
        >
          <Download className="h-5 w-5" />
          <span>Save Contact</span>
        </a>
      </div>
    </>
  );
}

