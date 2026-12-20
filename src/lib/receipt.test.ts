import { describe, expect, it } from "vitest";
import { validateReceipt } from "./receipt";

const valid = {
  merchant: "Cafe Nero",
  purchasedOn: "2026-03-02",
  total: "12.50",
  tax: "1.00",
  currency: "usd",
  category: "Meals",
  status: "confirmed",
};

describe("validateReceipt", () => {
  it("normalizes a complete receipt", () => {
    expect(validateReceipt(valid)).toEqual({
      ok: true,
      value: {
        merchant: "Cafe Nero",
        purchasedOn: "2026-03-02",
        totalCents: 1250,
        taxCents: 100,
        currency: "USD",
        category: "Meals",
        status: "confirmed",
        receiptNo: null,
        address: null,
        phone: null,
        taxPin: null,
        customer: null,
        paymentMethod: null,
        note: null,
        linesJson: null,
      },
    });
  });

  it("defaults a blank currency to USD and a blank tax to none", () => {
    const result = validateReceipt({
      ...valid,
      tax: "  ",
      currency: "",
      category: "  ",
      status: "needs_review",
    });
    expect(result).toMatchObject({
      ok: true,
      value: {
        taxCents: null,
        currency: "USD",
        category: null,
        status: "needs_review",
      },
    });
  });

  it("rejects a blank merchant, a bad date, and a bad status", () => {
    const result = validateReceipt({
      ...valid,
      merchant: "   ",
      purchasedOn: "2026-02-30",
      status: "paid",
    });
    expect(result).toEqual({
      ok: false,
      errors: {
        merchant: "Enter the merchant",
        purchasedOn: "Use a real date",
        status: "Choose review or confirmed",
      },
    });
  });

  it("rejects a merchant longer than 200 characters", () => {
    const result = validateReceipt({ ...valid, merchant: "a".repeat(201) });
    expect(result).toMatchObject({
      ok: false,
      errors: { merchant: "Merchant must be 200 characters or fewer" },
    });
  });
});
