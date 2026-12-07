import type { CardSideDesign } from "@/types/card-design";
import { CUSTOM_TEMPLATES } from "./custom-templates";
import { EXTRA_TEMPLATES } from "./custom-templates-2";
import { MODERN_TEMPLATES } from "./modern-templates";
import { ILLUSTRATED_TEMPLATES } from "./illustrated-templates";
import { PREMIUM_TEMPLATES } from "./premium-templates";
import { GALLERY_TEMPLATES } from "./gallery-templates";

export interface TemplateSeed {
  id: string;
  name: string;
  category:
    | "CORPORATE"
    | "MINIMAL"
    | "CREATIVE"
    | "LUXURY"
    | "TECHNOLOGY"
    | "PERSONAL_BRANDING";
  frontConfig: CardSideDesign;
  backConfig: CardSideDesign;
}

export const BASE_TEMPLATES: TemplateSeed[] = [
  {
    id: "tpl-corporate-navy",
    name: "Executive Navy",
    category: "CORPORATE",
    frontConfig: {
      backgroundType: "solid",
      backgroundColor: "#0F172A",
      gradient: { from: "#0F172A", to: "#1E293B", angleDeg: 135 },
      accentColor: "#2563EB",
      textColor: "#F8FAFC",
      elements: [
        {
          id: "f-bar",
          type: "accentBar",
          label: "Left Accent Bar",
          visible: true,
          xMm: 0,
          yMm: 0,
          widthMm: 4,
          heightMm: 51,
          backgroundColor: "#2563EB",
        },
        {
          id: "f-logo",
          type: "companyLogo",
          label: "Company Logo",
          visible: true,
          xMm: 10,
          yMm: 7,
          widthMm: 12,
          heightMm: 12,
        },
        {
          id: "f-company",
          type: "companyName",
          label: "Company Name",
          visible: true,
          xMm: 24,
          yMm: 9,
          widthMm: 58,
          heightMm: 6,
          fontFamily: "Montserrat",
          fontSizePt: 10,
          fontWeight: "bold",
          color: "#94A3B8",
          align: "left",
        },
        {
          id: "f-name",
          type: "fullName",
          label: "Full Name",
          visible: true,
          xMm: 10,
          yMm: 22,
          widthMm: 72,
          heightMm: 8,
          fontFamily: "Plus Jakarta Sans",
          fontSizePt: 14,
          fontWeight: "bold",
          color: "#FFFFFF",
          align: "left",
        },
        {
          id: "f-desig",
          type: "designation",
          label: "Designation",
          visible: true,
          xMm: 10,
          yMm: 29,
          widthMm: 72,
          heightMm: 5,
          fontFamily: "Inter",
          fontSizePt: 8.5,
          fontWeight: "medium",
          color: "#60A5FA",
          align: "left",
        },
        {
          id: "f-phone",
          type: "phone",
          label: "Phone",
          visible: true,
          xMm: 10,
          yMm: 37,
          widthMm: 45,
          heightMm: 4.5,
          fontFamily: "Inter",
          fontSizePt: 7.5,
          color: "#CBD5E1",
          align: "left",
        },
        {
          id: "f-email",
          type: "email",
          label: "Email",
          visible: true,
          xMm: 10,
          yMm: 42,
          widthMm: 60,
          heightMm: 4.5,
          fontFamily: "Inter",
          fontSizePt: 7.5,
          color: "#CBD5E1",
          align: "left",
        },
      ],
    },
    backConfig: {
      backgroundType: "solid",
      backgroundColor: "#FFFFFF",
      gradient: { from: "#FFFFFF", to: "#F1F5F9", angleDeg: 135 },
      accentColor: "#2563EB",
      textColor: "#0F172A",
      elements: [
        {
          id: "b-logo",
          type: "companyLogo",
          label: "Company Logo",
          visible: true,
          xMm: 10,
          yMm: 12,
          widthMm: 14,
          heightMm: 14,
        },
        {
          id: "b-company",
          type: "companyName",
          label: "Company Name",
          visible: true,
          xMm: 10,
          yMm: 28,
          widthMm: 40,
          heightMm: 6,
          fontFamily: "Montserrat",
          fontSizePt: 10,
          fontWeight: "bold",
          color: "#0F172A",
          align: "left",
        },
        {
          id: "b-website",
          type: "website",
          label: "Website",
          visible: true,
          xMm: 10,
          yMm: 35,
          widthMm: 40,
          heightMm: 5,
          fontFamily: "Inter",
          fontSizePt: 7.5,
          color: "#64748B",
          align: "left",
        },
        {
          id: "b-qr",
          type: "qrCode",
          label: "Dynamic QR Code",
          visible: true,
          xMm: 55,
          yMm: 10,
          widthMm: 25,
          heightMm: 25,
        },
        {
          id: "b-cta",
          type: "cta",
          label: "Scan CTA",
          visible: true,
          xMm: 55,
          yMm: 37,
          widthMm: 25,
          heightMm: 5,
          text: "SCAN TO CONNECT",
          fontFamily: "Inter",
          fontSizePt: 6.5,
          fontWeight: "semibold",
          color: "#2563EB",
          align: "center",
        },
      ],
    },
  },
];

export const DEFAULT_TEMPLATES: TemplateSeed[] = [
  ...BASE_TEMPLATES,
  ...CUSTOM_TEMPLATES,
  ...EXTRA_TEMPLATES,
  ...MODERN_TEMPLATES,
  ...ILLUSTRATED_TEMPLATES,
  ...PREMIUM_TEMPLATES,
  ...GALLERY_TEMPLATES,
];
