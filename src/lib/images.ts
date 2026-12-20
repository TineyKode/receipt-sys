import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const RECEIPT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STORED_PATH = /^uploads\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/i;

const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type StoredImageType = keyof typeof EXTENSIONS;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export function acceptedImageType(type: string): StoredImageType | null {
  if (type === "image/jpg" || type === "image/pjpeg" || type === "image/jpeg") {
    return "image/jpeg";
  }
  if (type === "image/png" || type === "image/webp") return type;
  return null;
}

function mediaTypeForExtension(extension: string): StoredImageType | null {
  if (extension === "jpg") return "image/jpeg";
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  return null;
}

function safePath(root: string, relative: string): string | null {
  if (!STORED_PATH.test(relative)) return null;
  const absolute = path.resolve(root, relative);
  const rootResolved = path.resolve(root);
  if (!absolute.startsWith(rootResolved + path.sep)) return null;
  return absolute;
}

export function createImageStore(root: string) {
  return {
    async save(id: string, bytes: Buffer, mime: string): Promise<string> {
      const mediaType = acceptedImageType(mime);
      if (!mediaType || !RECEIPT_ID.test(id)) throw new Error("Invalid receipt image");
      const relative = `uploads/${id}.${EXTENSIONS[mediaType]}`;
      const absolute = path.join(root, relative);
      await mkdir(/*turbopackIgnore: true*/ path.dirname(absolute), { recursive: true });
      await writeFile(/*turbopackIgnore: true*/ absolute, bytes);
      return relative;
    },

    async read(relative: string): Promise<{ bytes: Buffer; mediaType: StoredImageType } | null> {
      const absolute = safePath(root, relative);
      if (!absolute) return null;
      try {
        const bytes = await readFile(/*turbopackIgnore: true*/ absolute);
        const mediaType = mediaTypeForExtension(path.extname(absolute).slice(1).toLowerCase());
        if (!mediaType) return null;
        return { bytes, mediaType };
      } catch {
        return null;
      }
    },

    async remove(relative: string): Promise<void> {
      const absolute = safePath(root, relative);
      if (!absolute) return;
      await rm(/*turbopackIgnore: true*/ absolute, { force: true });
    },
  };
}

export type ImageStore = ReturnType<typeof createImageStore>;
