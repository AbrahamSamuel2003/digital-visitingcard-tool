import { z } from "zod";

const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Color must be a 6-digit hex code");

export const cardElementSchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    "fullName",
    "designation",
    "companyName",
    "phone",
    "email",
    "website",
    "address",
    "bio",
    "cta",
    "customText",
    "companyLogo",
    "profilePhoto",
    "qrCode",
    "divider",
    "accentBar",
    "vectorShape",
    "iconBadge",
    "imageAsset",
  ]),
  label: z.string().min(1),
  visible: z.boolean(),
  xMm: z.number().min(-5).max(150),
  yMm: z.number().min(-5).max(150),
  widthMm: z.number().min(0.2).max(150),
  heightMm: z.number().min(0.2).max(150),
  text: z.string().max(500).optional(),
  fontFamily: z
    .enum([
      "Inter",
      "Plus Jakarta Sans",
      "Playfair Display",
      "Space Grotesk",
      "Montserrat",
      "Lora",
      "JetBrains Mono",
      "Oswald",
      "Cormorant Garamond",
      "Orbitron",
      "Great Vibes",
      "Patrick Hand",
      "Brush Script MT",
    ])
    .optional(),
  fontSizePt: z.number().min(4).max(48).optional(),
  fontWeight: z.enum(["normal", "medium", "semibold", "bold"]).optional(),
  color: hexColor.optional(),
  align: z.enum(["left", "center", "right"]).optional(),
  backgroundColor: hexColor.optional(),
  borderRadiusMm: z.number().min(0).max(50).optional(),
  opacity: z.number().min(0).max(1).optional(),
  svgPath: z.string().max(4000).optional(),
  iconName: z
    .enum(["person", "phone", "email", "website", "location"])
    .optional(),
  badgeShape: z
    .enum(["circle", "diamond", "square", "outline-circle"])
    .optional(),
  iconColor: hexColor.optional(),
  imageUrl: z.string().max(500).optional(),
  letterSpacingEm: z.number().min(-0.1).max(1.5).optional(),
  shadow: z.boolean().optional(),
});

export const cardSideDesignSchema = z.object({
  backgroundType: z.enum(["solid", "gradient"]).optional().default("solid"),
  backgroundColor: hexColor,
  gradient: z
    .object({
      from: hexColor,
      to: hexColor,
      angleDeg: z.number().min(0).max(360),
    })
    .optional(),
  accentColor: hexColor,
  textColor: hexColor,
  cornerRadiusMm: z.number().min(0).max(12).optional(),
  pattern: z.enum(["none", "pinstripes"]).optional(),
  frameColor: hexColor.optional(),
  frameWidthMm: z.number().min(0).max(5).optional(),
  elements: z.array(cardElementSchema),
});

export const createCardSchema = z.object({
  cardName: z.string().trim().min(2, "Card name is required").max(80),
  templateId: z.string().min(1, "Please select a template"),
  profileId: z.string().optional(),
});

export const updateCardSchema = z.object({
  cardName: z.string().trim().min(2).max(80).optional(),
  frontDesign: cardSideDesignSchema.optional(),
  backDesign: cardSideDesignSchema.optional(),
  cardWidth: z.number().min(40).max(150).optional(),
  cardHeight: z.number().min(30).max(120).optional(),
  bleedMm: z.number().min(0).max(10).optional(),
});

export const publishCardSchema = z.object({
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});
