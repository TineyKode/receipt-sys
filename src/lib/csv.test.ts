import { describe, expect, it } from "vitest";
import { receiptsToCsv } from "./csv";
import type { ReceiptListItem } from "./search";

const receipt: ReceiptListItem = {
  id: "1",
  merchant: 'Cafe "Nero", Main',
  purchasedOn: "2026-03-02",
  totalCents: 1250,
  taxCents: null,
  currency: "USD",
  category: "Meals",
  status: "confirmed",
};

describe("receiptsToCsv", () => {
  it("quotes fields that contain commas or quotes", () => {
    const csv = receiptsToCsv([receipt]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv.slice(1)).toBe(
      [
        "id,merchant,date,total,tax,currency,category,status",
        '1,"Cafe ""Nero"", Main",2026-03-02,12.50,,USD,Meals,confirmed',
      ].join("\r\n") + "\r\n",
    );
  });

  it("writes a header when there are no receipts", () => {
    expect(receiptsToCsv([]).slice(1)).toBe(
      "id,merchant,date,total,tax,currency,category,status\r\n",
    );
  });
});
