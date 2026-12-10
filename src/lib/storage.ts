import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { nanoid } from "nanoid";

const ALLOWED_MIME_TYPES = new Map<string, string>([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
  ["image/svg+xml", "svg"],
]);

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export async function saveUploadedImage(
  file: File,
  folder: "avatars" | "logos"
): Promise<{ url: string }> {
  const ext = ALLOWED_MIME_TYPES.get(file.type);
  if (!ext) {
    throw new Error("Only PNG, JPEG, WebP, and SVG images are allowed.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Image size must be 2 MB or smaller.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // On Vercel/serverless filesystems public/ is read-only; return a portable data URL
  if (!process.env.VERCEL) {
    try {
      const filename = `${nanoid(12)}.${ext}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, filename), buffer);
      return { url: `/uploads/${folder}/${filename}` };
    } catch {
      // Fall through to portable data URL if disk write is unavailable
    }
  }

  return {
    url: `data:${file.type};base64,${buffer.toString("base64")}`,
  };
}

