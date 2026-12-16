import React from "react";

/**
 * Custom vector illustration for empty visiting card states:
 * Designer crafting a royal-blue & gold visiting card alongside a QR-scanned mobile profile.
 */
export function CardsEmptyIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 340 180"
      fill="none"
      className="mx-auto h-40 w-auto shrink-0 sm:h-48"
    >
      {/* Warm backdrop halo and grounded shadow plane */}
      <ellipse cx="170" cy="96" rx="146" ry="72" fill="#F7EFE2" />
      <ellipse cx="170" cy="162" rx="132" ry="7" fill="#E8DFCE" opacity="0.85" />

      {/* Subtle motion / studio accents */}
      <path
        d="M32 96 C28 108, 30 122, 36 132"
        stroke="#101a45"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.35"
      />
      <path
        d="M308 88 C312 100, 310 114, 304 124"
        stroke="#101a45"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.35"
      />
      <circle cx="52" cy="54" r="3.5" fill="#ffc46b" stroke="#101a45" strokeWidth="1.4" />
      <circle cx="292" cy="48" r="3" fill="#1f45d8" stroke="#101a45" strokeWidth="1.4" />

      {/* ========================================================
          DESIGNER CHARACTER (LEFT)
         ======================================================== */}
      <g id="card-designer">
        {/* Trousers & shoes */}
        <path
          d="M72 122 L68 158 H80 L84 134 L94 134 L98 158 H110 L104 122 Z"
          fill="#101a45"
          stroke="#070b18"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="65" y="156" width="16" height="5" rx="2.5" fill="#1f45d8" stroke="#070b18" strokeWidth="1.6" />
        <rect x="96" y="156" width="16" height="5" rx="2.5" fill="#1f45d8" stroke="#070b18" strokeWidth="1.6" />

        {/* Royal-blue studio jacket / shirt */}
        <path
          d="M70 84 C73 78, 101 78, 104 84 L107 124 H67 Z"
          fill="#1f45d8"
          stroke="#070b18"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Gold collar / badge */}
        <path d="M82 80 L87 92 L92 80 Z" fill="#ffc46b" stroke="#070b18" strokeWidth="1.4" />

        {/* Arm reaching toward card */}
        <path
          d="M102 88 L128 96 L124 105 L99 97 Z"
          fill="#1f45d8"
          stroke="#070b18"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="129" cy="100" r="4.5" fill="#E7AF80" stroke="#070b18" strokeWidth="1.6" />

        {/* Head & hair */}
        <rect x="83" y="72" width="8" height="8" fill="#E7AF80" stroke="#070b18" strokeWidth="1.5" />
        <circle cx="87" cy="60" r="11" fill="#E7AF80" stroke="#070b18" strokeWidth="2" />
        <path
          d="M76 58 C76 47, 94 45, 98 55 C94 52, 83 52, 77 60 Z"
          fill="#101a45"
          stroke="#070b18"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Friendly smile & eyes */}
        <circle cx="84" cy="60" r="1.2" fill="#070b18" />
        <circle cx="91" cy="60" r="1.2" fill="#070b18" />
        <path d="M84 65 Q87.5 68 91 65" stroke="#070b18" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* ========================================================
          CENTER VISITING CARD PAIR (FRONT + BACK QR)
         ======================================================== */}
      <g id="visiting-cards-pair">
        {/* Back tilted gold/navy card */}
        <g transform="rotate(-7 185 88)">
          <rect
            x="132"
            y="48"
            width="104"
            height="62"
            rx="8"
            fill="#ffc46b"
            stroke="#070b18"
            strokeWidth="2"
          />
          <rect x="142" y="58" width="24" height="24" rx="4" fill="#ffffff" stroke="#070b18" strokeWidth="1.4" />
          <rect x="146" y="62" width="6" height="6" rx="1" fill="#101a45" />
          <rect x="156" y="62" width="6" height="6" rx="1" fill="#1f45d8" />
          <rect x="146" y="72" width="6" height="6" rx="1" fill="#1f45d8" />
          <rect x="156" y="72" width="6" height="6" rx="1" fill="#101a45" />
        </g>

        {/* Front crisp white card */}
        <rect
          x="138"
          y="74"
          width="112"
          height="66"
          rx="9"
          fill="#ffffff"
          stroke="#070b18"
          strokeWidth="2"
        />
        {/* Royal-blue left accent strip */}
        <path
          d="M147 74 H164 V140 H147 C142 140 138 136 138 131 V83 C138 78 142 74 147 74 Z"
          fill="#1f45d8"
          stroke="#070b18"
          strokeWidth="1.8"
        />
        <circle cx="151" cy="94" r="6" fill="#ffc46b" stroke="#070b18" strokeWidth="1.4" />
        {/* Profile lines */}
        <rect x="174" y="88" width="44" height="5" rx="2.5" fill="#101a45" />
        <rect x="174" y="98" width="30" height="3.5" rx="1.75" fill="#1f45d8" opacity="0.8" />
        <rect x="174" y="112" width="52" height="3" rx="1.5" fill="#454b60" opacity="0.45" />
        <rect x="174" y="119" width="40" height="3" rx="1.5" fill="#454b60" opacity="0.45" />
        <rect x="174" y="126" width="34" height="3" rx="1.5" fill="#454b60" opacity="0.45" />
      </g>

      {/* ========================================================
          DIGITAL MOBILE PROFILE (RIGHT)
         ======================================================== */}
      <g id="mobile-profile">
        <rect
          x="252"
          y="58"
          width="48"
          height="92"
          rx="9"
          fill="#101a45"
          stroke="#070b18"
          strokeWidth="2"
        />
        <rect x="256" y="64" width="40" height="78" rx="6" fill="#f1ece1" />
        {/* Phone header */}
        <path d="M256 70 C256 66.7 258.7 64 262 64 H290 C293.3 64 296 66.7 296 70 V84 H256 V70 Z" fill="#1f45d8" />
        <circle cx="276" cy="84" r="9" fill="#101a45" stroke="#f1ece1" strokeWidth="2.5" />
        <rect x="266" y="98" width="20" height="3.5" rx="1.75" fill="#070b18" />
        <rect x="269" y="105" width="14" height="2.5" rx="1.25" fill="#1f45d8" />
        <rect x="263" y="114" width="26" height="9" rx="4.5" fill="#1f45d8" />
        <rect x="263" y="127" width="26" height="6" rx="3" fill="#ffffff" stroke="#ddd6c7" strokeWidth="1" />
      </g>
    </svg>
  );
}

