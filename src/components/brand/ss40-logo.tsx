import { cn } from "@/lib/utils";

export function Ss40Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8 shrink-0", className)}
      aria-hidden="true"
    >
      {/* Royal-blue rounded container matching primary theme */}
      <rect width="64" height="64" rx="16" fill="#1f45d8" />
      {/* Back tilted gold card */}
      <rect
        x="14"
        y="16"
        width="38"
        height="26"
        rx="5"
        transform="rotate(-8 14 16)"
        fill="#ffc46b"
      />
      {/* Front crisp visiting card */}
      <rect x="11" y="21" width="40" height="27" rx="5" fill="#ffffff" />
      {/* Card text lines */}
      <rect x="16" y="27" width="16" height="3.5" rx="1.75" fill="#101a45" />
      <rect
        x="16"
        y="33"
        width="11"
        height="2.5"
        rx="1.25"
        fill="#454b60"
        opacity="0.65"
      />
      <rect
        x="16"
        y="38"
        width="14"
        height="2.5"
        rx="1.25"
        fill="#1f45d8"
        opacity="0.8"
      />
      {/* Mini 2x2 QR mark */}
      <rect x="37" y="27" width="4" height="4" rx="1" fill="#1f45d8" />
      <rect x="42.5" y="27" width="4" height="4" rx="1" fill="#101a45" />
      <rect x="37" y="32.5" width="4" height="4" rx="1" fill="#101a45" />
      <rect x="42.5" y="32.5" width="4" height="4" rx="1" fill="#ffc46b" />
    </svg>
  );
}
