import Database from "better-sqlite3";
import { describe, expect, it } from "vitest";
import { createReceiptRepository, type ReceiptRecord } from "./receipts-repo";

function sample(overrides: Partial<ReceiptRecord> = {}): ReceiptRecord {
  return {
    id: "6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33",
    merchant: "Cafe Nero",
    purchasedOn: "2026-03-02",
    totalCents: 1250,
    taxCents: 100,
    currency: "USD",
    category: "Meals",
    status: "needs_review",
    imagePath: "uploads/6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33.jpg",
    receiptNo: null,
    address: null,
    phone: null,
    taxPin: null,
    customer: null,
    paymentMethod: null,
    note: null,
    linesJson: null,
    createdAt: "2026-03-02T10:00:00.000Z",
    updatedAt: "2026-03-02T10:00:00.000Z",
    ...overrides,
  };
}

describe("createReceiptRepository", () => {
  it("inserts, reads, and lists newest purchase dates first", () => {
    const repo = createReceiptRepository(new Database(":memory:"));
    repo.insert(sample());
    repo.insert(
      sample({
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        merchant: "Older shop",
        purchasedOn: "2026-01-01",
        createdAt: "2026-03-03T10:00:00.000Z",
      }),
    );

    expect(repo.get(sample().id)?.merchant).toBe("Cafe Nero");
    expect(repo.list().map((item) => item.merchant)).toEqual(["Cafe Nero", "Older shop"]);
  });

  it("updates an existing receipt and does not invent one", () => {
    const repo = createReceiptRepository(new Database(":memory:"));
    expect(repo.update(sample({ merchant: "Missing" }))).toBe(false);
    repo.insert(sample());
    expect(repo.update(sample({ merchant: "Updated Cafe", status: "confirmed" }))).toBe(true);
    expect(repo.get(sample().id)).toMatchObject({
      merchant: "Updated Cafe",
      status: "confirmed",
    });
  });

  it("adds print columns when the table already exists", () => {
    const sqlite = new Database(":memory:");
    sqlite.exec(`
      CREATE TABLE receipts (
        id TEXT PRIMARY KEY,
        merchant TEXT NOT NULL,
        purchased_on TEXT NOT NULL,
        total_cents INTEGER NOT NULL,
        tax_cents INTEGER,
        currency TEXT NOT NULL,
        category TEXT,
        status TEXT NOT NULL,
        image_path TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
    const repo = createReceiptRepository(sqlite);
    repo.insert(
      sample({
        receiptNo: "1042",
        address: "Nairobi",
        phone: "0700000000",
        taxPin: "P000000000A",
        customer: "Jane",
        paymentMethod: "M-Pesa",
        note: "Thank you",
        linesJson: '[{"description":"Tea","quantity":"2","amount":"1.50"}]',
      }),
    );
    expect(repo.get(sample().id)).toMatchObject({
      receiptNo: "1042",
      address: "Nairobi",
      customer: "Jane",
      linesJson: '[{"description":"Tea","quantity":"2","amount":"1.50"}]',
    });
  });

  it("deletes a receipt and returns the stored row", () => {
    const repo = createReceiptRepository(new Database(":memory:"));
    repo.insert(sample());
    expect(repo.delete(sample().id)?.merchant).toBe("Cafe Nero");
    expect(repo.get(sample().id)).toBeNull();
    expect(repo.delete(sample().id)).toBeNull();
  });
});
