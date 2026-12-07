export interface VCardInput {
  fullName: string;
  designation?: string | null;
  companyName?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  bio?: string | null;
  profileUrl?: string;
}

function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export function buildVCard(input: VCardInput): string {
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCardValue(input.fullName)}`,
  ];

  if (input.companyName) {
    lines.push(`ORG:${escapeVCardValue(input.companyName)}`);
  }
  if (input.designation) {
    lines.push(`TITLE:${escapeVCardValue(input.designation)}`);
  }
  if (input.phone) {
    lines.push(`TEL;TYPE=CELL,VOICE:${input.phone}`);
  }
  if (input.email) {
    lines.push(`EMAIL;TYPE=INTERNET,WORK:${input.email}`);
  }
  if (input.website) {
    lines.push(`URL:${input.website}`);
  }
  if (input.profileUrl) {
    lines.push(`URL;TYPE=DIGITAL-CARD:${input.profileUrl}`);
  }

  const adrParts = [
    "",
    "",
    input.address ? escapeVCardValue(input.address) : "",
    input.city ? escapeVCardValue(input.city) : "",
    input.state ? escapeVCardValue(input.state) : "",
    "",
    input.country ? escapeVCardValue(input.country) : "",
  ];
  if (adrParts.some(Boolean)) {
    lines.push(`ADR;TYPE=WORK:${adrParts.join(";")}`);
  }

  if (input.bio) {
    lines.push(`NOTE:${escapeVCardValue(input.bio)}`);
  }

  lines.push("END:VCARD");
  return lines.join("\r\n");
}

