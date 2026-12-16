import React from "react";

/**
 * Empty-state illustration for "My Cards": a designer presents a visiting card,
 * the QR side is scanned, and the digital profile opens on a phone.
 * Flat colours only, no gradients, no animation.
 */
export function CardsEmptyIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 240"
      fill="none"
      className="mx-auto h-40 w-auto shrink-0 sm:h-52"
    >
      {/* backdrop + ground */}
      <path d="M40 128C40 70 100 24 212 24s168 46 168 104-60 92-168 92S40 186 40 128z" fill="#F7EFE2" />
      <ellipse cx="212" cy="218" rx="170" ry="8" fill="#E8DFCE" />

      {/* PHONE (right) */}
      <g stroke="#070b18" strokeWidth="2" strokeLinejoin="round">
        <rect x="334" y="70" width="60" height="124" rx="11" fill="#101a45" />
      </g>
      <rect x="339" y="76" width="50" height="112" rx="7" fill="#f1ece1" />
      <path d="M339 83a7 7 0 0 1 7-7h36a7 7 0 0 1 7 7v26h-50z" fill="#1f45d8" />
      <circle cx="364" cy="110" r="11" fill="#ffc46b" stroke="#f1ece1" strokeWidth="3" />
      <circle cx="364" cy="107" r="3.6" fill="#101a45" />
      <path d="M357.5 116a6.5 5 0 0 1 13 0z" fill="#101a45" />
      <rect x="351" y="128" width="26" height="4.5" rx="2.25" fill="#101a45" />
      <rect x="355" y="136" width="18" height="3" rx="1.5" fill="#1f45d8" opacity=".75" />
      <rect x="345" y="146" width="38" height="11" rx="5.5" fill="#1f45d8" />
      <rect x="345" y="161" width="17" height="14" rx="4" fill="#0f7a54" />
      <rect x="366" y="161" width="17" height="14" rx="4" fill="#101a45" />
      {/* success badge */}
      <g stroke="#070b18" strokeWidth="2">
        <circle cx="392" cy="76" r="11" fill="#0f7a54" />
      </g>
      <path d="M386.5 76.5l4 4 6.5-7.5" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {/* BACK CARD with QR */}
      <g transform="translate(0 -18) rotate(-8 262 104)">
        <rect x="198" y="52" width="128" height="80" rx="10" fill="#fff" stroke="#070b18" strokeWidth="2" />
        {/* QR 7x7, cell 5 => 35 */}
        <g transform="translate(244 69)">
          <g fill="#101a45">
            <rect width="15" height="15" rx="2.5" />
            <rect x="20" width="15" height="15" rx="2.5" />
            <rect y="20" width="15" height="15" rx="2.5" />
          </g>
          <g fill="#fff">
            <rect x="2.5" y="2.5" width="10" height="10" rx="1.5" />
            <rect x="22.5" y="2.5" width="10" height="10" rx="1.5" />
            <rect x="2.5" y="22.5" width="10" height="10" rx="1.5" />
          </g>
          <g fill="#1f45d8">
            <rect x="5.5" y="5.5" width="4" height="4" rx="1" />
            <rect x="25.5" y="5.5" width="4" height="4" rx="1" />
            <rect x="5.5" y="25.5" width="4" height="4" rx="1" />
          </g>
          <g fill="#101a45">
            <rect x="20" y="20" width="5" height="5" rx="1" />
            <rect x="30" y="20" width="5" height="5" rx="1" />
            <rect x="25" y="25" width="5" height="5" rx="1" />
            <rect x="20" y="30" width="5" height="5" rx="1" />
            <rect x="30" y="30" width="5" height="5" rx="1" fill="#ffc46b" />
          </g>
        </g>
        {/* scan frame */}
        <path d="M236 74v-5a5 5 0 0 1 5-5h5M284 64h5a5 5 0 0 1 5 5v5M294 112v5a5 5 0 0 1-5 5h-5M246 122h-5a5 5 0 0 1-5-5v-5" stroke="#ffc46b" strokeWidth="3.5" strokeLinecap="round" />
      </g>

      {/* FRONT CARD */}
      <rect x="160" y="104" width="136" height="82" rx="11" fill="#070b18" opacity=".14" transform="translate(5 6)" />
      <rect x="160" y="104" width="136" height="82" rx="11" fill="#101a45" stroke="#070b18" strokeWidth="2" />
      <rect x="160" y="104" width="10" height="82" rx="5" fill="#1f45d8" />
      <circle cx="194" cy="128" r="11" fill="#ffc46b" stroke="#070b18" strokeWidth="1.6" />
      <circle cx="194" cy="125" r="3.6" fill="#101a45" />
      <path d="M187.5 135a6.5 5 0 0 1 13 0z" fill="#101a45" />
      <rect x="214" y="120" width="56" height="6.5" rx="3.25" fill="#fff" />
      <rect x="214" y="131" width="38" height="4.5" rx="2.25" fill="#ffc46b" />
      <rect x="182" y="152" width="70" height="3.5" rx="1.75" fill="#fff" opacity=".55" />
      <rect x="182" y="161" width="54" height="3.5" rx="1.75" fill="#fff" opacity=".55" />
      <rect x="182" y="170" width="62" height="3.5" rx="1.75" fill="#fff" opacity=".55" />
      <g fill="#fff">
        <rect x="268" y="154" width="7" height="7" rx="1.6" />
        <rect x="278" y="154" width="7" height="7" rx="1.6" fill="#ffc46b" />
        <rect x="268" y="164" width="7" height="7" rx="1.6" fill="#ffc46b" />
        <rect x="278" y="164" width="7" height="7" rx="1.6" />
      </g>

      {/* DESIGNER */}
      <g stroke="#070b18" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        {/* legs */}
        <path d="M86 160h18l-2 44H88z" fill="#101a45" />
        <path d="M106 160h18l4 44h-16z" fill="#101a45" />
        <path d="M84 203h22a4 4 0 0 1 4 4v3H80v-3a4 4 0 0 1 4-4z" fill="#ffc46b" />
        <path d="M112 203h20a4 4 0 0 1 4 4v3h-26v-3a4 4 0 0 1 2-4z" fill="#ffc46b" />
        {/* back arm (down) */}
        <path d="M86 104l-14 36 10 5 16-36z" fill="#1f45d8" />
        <circle cx="76" cy="147" r="6" fill="#E7AF80" />
        {/* torso */}
        <path d="M84 104c2-8 38-8 40 0l4 58H80z" fill="#1f45d8" />
        <path d="M98 98l7 14 7-14z" fill="#fff" />
        <rect x="109" y="124" width="11" height="14" rx="2.5" fill="#ffc46b" />
        {/* neck + head */}
        <rect x="99" y="90" width="12" height="10" rx="3" fill="#E7AF80" />
        <circle cx="105" cy="76" r="15" fill="#E7AF80" />
        <path d="M90 74c-2-18 28-22 31-4-6-5-18-6-26 5z" fill="#101a45" />
        <circle cx="100" cy="78" r="1.5" fill="#070b18" stroke="none" />
        <circle cx="110" cy="78" r="1.5" fill="#070b18" stroke="none" />
        <path d="M100 84q5 4 10 0" strokeWidth="1.8" />
        {/* front arm presenting the card */}
        <path d="M118 106l34 10-4 12-34-12z" fill="#1f45d8" />
        <circle cx="154" cy="122" r="6.5" fill="#E7AF80" />
      </g>
    </svg>
  );
}
