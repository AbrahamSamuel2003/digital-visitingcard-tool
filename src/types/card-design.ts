export type CardSide = "front" | "back";

export type CardFontFamily =
  | "Inter"
  | "Plus Jakarta Sans"
  | "Playfair Display"
  | "Space Grotesk"
  | "Montserrat"
  | "Lora"
  | "JetBrains Mono"
  | "Oswald"
  | "Cormorant Garamond"
  | "Orbitron"
  | "Great Vibes"
  | "Patrick Hand"
  | "Brush Script MT";

export type TextAlignment = "left" | "center" | "right";

export type CardIconName =
  | "person"
  | "phone"
  | "email"
  | "website"
  | "location";

export type CardBadgeShape =
  | "circle"
  | "diamond"
  | "square"
  | "outline-circle";

export type CardElementType =
  | "fullName"
  | "designation"
  | "companyName"
  | "phone"
  | "email"
  | "website"
  | "address"
  | "bio"
  | "cta"
  | "customText"
  | "companyLogo"
  | "profilePhoto"
  | "qrCode"
  | "divider"
  | "accentBar"
  | "vectorShape"
  | "iconBadge"
  | "imageAsset";

export interface CardElement {
  id: string;
  type: CardElementType;
  label: string;
  visible: boolean;
  /** X position in millimeters from left edge */
  xMm: number;
  /** Y position in millimeters from top edge */
  yMm: number;
  /** Width in millimeters */
  widthMm: number;
  /** Height in millimeters */
  heightMm: number;
  /** Optional custom text override; if omitted, pulls dynamically or uses default */
  text?: string;
  fontFamily?: CardFontFamily;
  fontSizePt?: number;
  fontWeight?: "normal" | "medium" | "semibold" | "bold";
  color?: string;
  align?: TextAlignment;
  backgroundColor?: string;
  borderRadiusMm?: number;
  opacity?: number;
  /** SVG path `d` attribute in `0 0 widthMm heightMm` coordinate space */
  svgPath?: string;
  /** Icon badge properties */
  iconName?: CardIconName;
  badgeShape?: CardBadgeShape;
  iconColor?: string;
  /** Decorative template image asset URL (e.g. /templates/...) */
  imageUrl?: string;
  /** Letter spacing in em (e.g., 0.25 for luxury wide tracking) */
  letterSpacingEm?: number;
  /** Soft 3D elevation drop shadow */
  shadow?: boolean;
}

export interface CardBackgroundGradient {
  from: string;
  to: string;
  angleDeg: number;
}

export interface CardSideDesign {
  backgroundType?: "solid" | "gradient";
  backgroundColor: string;
  gradient?: CardBackgroundGradient;
  accentColor: string;
  textColor: string;
  cornerRadiusMm?: number;
  pattern?: "none" | "pinstripes";
  frameColor?: string;
  frameWidthMm?: number;
  elements: CardElement[];
}

export interface CardDimensions {
  widthMm: number;
  heightMm: number;
  bleedMm: number;
}
