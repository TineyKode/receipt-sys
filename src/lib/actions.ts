"use server";

import { redirect } from "next/navigation";
import { acceptedImageType, MAX_IMAGE_BYTES } from "./images";
import { getImageStore, getRepository } from "./db";
import { readReceiptPhoto } from "./grok";
import type { ExtractedFields } from "./extraction";
import type { FormState } from "./form-state";
import { saveReceiptFromForm, type SaveDeps } from "./save-receipt";

type ExtractResult =
  | { ok: true; fields: ExtractedFields }
  | { ok: false; error: string };

function deps(): SaveDeps {
  return {
    repo: getRepository(),
    images: getImageStore(),
    now: () => new Date().toISOString(),
    id: () => crypto.randomUUID(),
  };
}

export async function extractFromImage(formData: FormData): Promise<ExtractResult> {
  const uploaded = formData.get("image");
  if (!(uploaded instanceof File) || uploaded.size === 0) {
    return { ok: false, error: "Choose a JPEG, PNG, or WebP image" };
  }
  if (uploaded.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: "Image must be 10 MB or smaller" };
  }
  const mediaType = acceptedImageType(uploaded.type);
  if (!mediaType) return { ok: false, error: "Use a JPEG, PNG, or WebP image" };
  if (!process.env.XAI_API_KEY) {
    return {
      ok: false,
      error: "Add XAI_API_KEY to .env.local to read a photo. You can still type the fields.",
    };
  }

  try {
    const fields = await readReceiptPhoto({
      bytes: Buffer.from(await uploaded.arrayBuffer()),
      mediaType,
    });
    if (!fields) {
      return {
        ok: false,
        error: "Add XAI_API_KEY to .env.local to read a photo. You can still type the fields.",
      };
    }
    return { ok: true, fields };
  } catch {
    return { ok: false, error: "Could not read this receipt. Type the fields instead." };
  }
}

export async function createReceipt(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const result = await saveReceiptFromForm(formData, deps());
  if (!result.ok) return { errors: result.errors, message: result.message };
  redirect(`/receipts/${result.id}?saved=1`);
}

export async function updateReceipt(
  id: string,
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const result = await saveReceiptFromForm(formData, deps(), id);
  if (!result.ok) return { errors: result.errors, message: result.message };
  redirect(`/receipts/${id}?saved=1`);
}

export async function removeReceipt(id: string): Promise<void> {
  const existing = getRepository().delete(id);
  if (existing?.imagePath) await getImageStore().remove(existing.imagePath);
  redirect("/");
}
