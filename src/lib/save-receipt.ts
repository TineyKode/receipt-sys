import type { FormState, SaveErrors } from "./form-state";
import { acceptedImageType, MAX_IMAGE_BYTES, type ImageStore } from "./images";
import { assignReceiptNo, type PrintLine } from "./print-details";
import { validateReceipt } from "./receipt";
import type { ReceiptRepository } from "./receipts-repo";

export type { FormState, SaveErrors };

export type SaveDeps = {
  repo: ReceiptRepository;
  images: ImageStore;
  now: () => string;
  id: () => string;
};

export type SaveResult =
  | { ok: true; id: string }
  | { ok: false; errors: SaveErrors; message: string | null };

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function linesFromForm(formData: FormData): PrintLine[] {
  const descriptions = formData.getAll("lineDescription");
  const quantities = formData.getAll("lineQuantity");
  const amounts = formData.getAll("lineAmount");
  return descriptions.map((description, index) => ({
    description: typeof description === "string" ? description : "",
    quantity: typeof quantities[index] === "string" ? quantities[index] : "1",
    amount: typeof amounts[index] === "string" ? amounts[index] : "",
  }));
}

export async function saveReceiptFromForm(
  formData: FormData,
  deps: SaveDeps,
  existingId?: string,
): Promise<SaveResult> {
  const existing = existingId ? deps.repo.get(existingId) : null;
  if (existingId && !existing) {
    return { ok: false, errors: {}, message: "Receipt not found" };
  }

  const uploaded = formData.get("image");
  let imageError: string | undefined;
  let imageBytes: Buffer | null = null;
  let imageType: string | null = null;
  if (uploaded instanceof File && uploaded.size > 0) {
    const mediaType = acceptedImageType(uploaded.type);
    if (uploaded.size > MAX_IMAGE_BYTES) imageError = "Image must be 10 MB or smaller";
    else if (!mediaType) imageError = "Use a JPEG, PNG, or WebP image";
    else {
      imageBytes = Buffer.from(await uploaded.arrayBuffer());
      imageType = mediaType;
    }
  }

  const validated = validateReceipt({
    merchant: field(formData, "merchant"),
    purchasedOn: field(formData, "purchasedOn"),
    total: field(formData, "total"),
    tax: field(formData, "tax"),
    currency: field(formData, "currency"),
    category: field(formData, "category"),
    status: field(formData, "status"),
    receiptNo: field(formData, "receiptNo"),
    address: field(formData, "address"),
    phone: field(formData, "phone"),
    taxPin: field(formData, "taxPin"),
    customer: field(formData, "customer"),
    paymentMethod: field(formData, "paymentMethod"),
    note: field(formData, "note"),
    lines: linesFromForm(formData),
  });

  if (imageError || !validated.ok) {
    return {
      ok: false,
      errors: {
        ...(validated.ok ? {} : validated.errors),
        ...(imageError ? { image: imageError } : {}),
      },
      message: null,
    };
  }

  const id = existing?.id ?? deps.id();
  let imagePath = existing?.imagePath ?? null;
  if (imageBytes && imageType) {
    const nextPath = await deps.images.save(id, imageBytes, imageType);
    if (existing?.imagePath && existing.imagePath !== nextPath) {
      await deps.images.remove(existing.imagePath);
    }
    imagePath = nextPath;
  }

  const record = {
    id,
    ...validated.value,
    receiptNo: assignReceiptNo(validated.value.receiptNo ?? "", id),
    imagePath,
    createdAt: existing?.createdAt ?? deps.now(),
    updatedAt: deps.now(),
  };

  if (existing) deps.repo.update(record);
  else deps.repo.insert(record);
  return { ok: true, id };
}
