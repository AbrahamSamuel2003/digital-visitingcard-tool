export function SectionCurveDivider({
  topColor,
  bottomColor,
  variant = "wave",
}: {
  topColor: string;
  bottomColor: string;
  variant?: "wave" | "arch" | "dip";
}) {
  const pathD =
    variant === "arch"
      ? "M0,56 C360,0 1080,0 1440,56 L1440,72 L0,72 Z"
      : variant === "dip"
      ? "M0,18 C420,70 1020,70 1440,18 L1440,72 L0,72 Z"
      : "M0,44 C320,8 620,68 960,38 C1180,18 1340,34 1440,46 L1440,72 L0,72 Z";

  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden leading-none"
      style={{ backgroundColor: topColor }}
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="block h-10 w-full sm:h-14 lg:h-16"
      >
        <path d={pathD} fill={bottomColor} />
      </svg>
    </div>
  );
}

