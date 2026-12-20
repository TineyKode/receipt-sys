import { describe, expect, it } from "vitest";
import { filterReceipts, formatReceiptDate, type ReceiptListItem } from "./search";

const receipts: ReceiptListItem[] = [
  {
    id: "1",
    merchant: "Cafe Nero",
    purchasedOn: "2026-03-02",
    totalCents: 1250,
    taxCents: 100,
    currency: "USD",
    category: "Meals",
    status: "confirmed",
  },
  {
    id: "2",
    merchant: "City Market",
    purchasedOn: "2026-01-15",
    totalCents: 4800,
    taxCents: null,
    currency: "USD",
    category: "Groceries",
    status: "needs_review",
  },
];

describe("filterReceipts", () => {
  it("returns every receipt when the query and status are open", () => {
    expect(filterReceipts(receipts, "", "all")).toEqual(receipts);
  });

  it("matches merchant text without caring about case", () => {
    expect(filterReceipts(receipts, "nero", "all").map((item) => item.id)).toEqual([
      "1",
    ]);
  });

  it("matches a date prefix and a formatted amount", () => {
    expect(filterReceipts(receipts, "2026-01", "all").map((item) => item.id)).toEqual([
      "2",
    ]);
    expect(filterReceipts(receipts, "12.50", "all").map((item) => item.id)).toEqual([
      "1",
    ]);
  });

  it("matches an amount typed with one decimal place", () => {
    expect(filterReceipts(receipts, "12.5", "all").map((item) => item.id)).toEqual([
      "1",
    ]);
  });

  it("limits the list to one status", () => {
    expect(filterReceipts(receipts, "", "needs_review").map((item) => item.id)).toEqual([
      "2",
    ]);
  });

  it("returns nothing for an unknown status", () => {
    expect(filterReceipts(receipts, "", "archived")).toEqual([]);
  });

  it("formats a receipt date without shifting the day", () => {
    expect(formatReceiptDate("2026-03-02")).toBe("Mar 2, 2026");
  });
});
