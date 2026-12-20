import Database from "better-sqlite3";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createImageStore } from "./images";
import { createReceiptRepository } from "./receipts-repo";
import { saveReceiptFromForm } from "./save-receipt";

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function harness() {
  const dir = await mkdtemp(path.join(os.tmpdir(), "receipt-save-"));
  dirs.push(dir);
  const repo = createReceiptRepository(new Database(":memory:"));
  const images = createImageStore(dir);
  let n = 0;
  const deps = {
    repo,
    images,
    now: () => "2026-03-02T12:00:00.000Z",
    id: () => {
      n += 1;
      return n === 1
        ? "6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33"
        : "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    },
  };
  return { repo, images, deps };
}

function form(fields: Record<string, string>, file?: File) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  if (file) data.set("image", file);
  return data;
}

const fields = {
  merchant: "Cafe Nero",
  purchasedOn: "2026-03-02",
  total: "12.50",
  tax: "1.00",
  currency: "USD",
  category: "Meals",
  status: "confirmed",
};

describe("saveReceiptFromForm", () => {
  it("stores a confirmed receipt and its photo", async () => {
    const { repo, deps } = await harness();
    const result = await saveReceiptFromForm(
      form(fields, new File([Buffer.from("jpeg")], "receipt.jpg", { type: "image/jpeg" })),
      deps,
    );
    expect(result).toEqual({ ok: true, id: "6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33" });
    expect(repo.get("6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33")).toMatchObject({
      merchant: "Cafe Nero",
      totalCents: 1250,
      status: "confirmed",
      imagePath: "uploads/6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33.jpg",
    });
  });

  it("rejects an invalid receipt without writing a row", async () => {
    const { repo, deps } = await harness();
    const result = await saveReceiptFromForm(form({ ...fields, merchant: " " }), deps);
    expect(result.ok).toBe(false);
    expect(repo.list()).toEqual([]);
  });

  it("keeps the existing photo when an edit has no new file", async () => {
    const { repo, deps } = await harness();
    await saveReceiptFromForm(
      form(
        { ...fields, status: "needs_review" },
        new File([Buffer.from("jpeg")], "receipt.jpg", { type: "image/jpeg" }),
      ),
      deps,
    );
    const result = await saveReceiptFromForm(
      form({ ...fields, merchant: "Updated Cafe", status: "confirmed" }),
      deps,
      "6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33",
    );
    expect(result.ok).toBe(true);
    expect(repo.get("6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33")).toMatchObject({
      merchant: "Updated Cafe",
      status: "confirmed",
      imagePath: "uploads/6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33.jpg",
    });
  });

  it("stores the details that appear on the printed receipt", async () => {
    const { repo, deps } = await harness();
    const data = form({ ...fields, receiptNo: "1042", address: "Nairobi", customer: "Jane" });
    data.append("lineDescription", "Tea");
    data.append("lineQuantity", "2");
    data.append("lineAmount", "1.50");
    const result = await saveReceiptFromForm(data, deps);
    expect(result.ok).toBe(true);
    expect(repo.get("6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33")).toMatchObject({
      receiptNo: "1042",
      address: "Nairobi",
      customer: "Jane",
      linesJson: '[{"description":"Tea","quantity":"2","amount":"1.50"}]',
    });
  });

  it("rejects a file that is not a jpeg, png, or webp", async () => {
    const { repo, deps } = await harness();
    const result = await saveReceiptFromForm(
      form(fields, new File([Buffer.from("gif")], "receipt.gif", { type: "image/gif" })),
      deps,
    );
    expect(result).toMatchObject({
      ok: false,
      errors: { image: "Use a JPEG, PNG, or WebP image" },
    });
    expect(repo.list()).toEqual([]);
  });
});
