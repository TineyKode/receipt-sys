import { describe, expect, it } from "vitest";
import { assignReceiptNo, sumLineAmounts, validateLines } from "./print-details";

describe("validateLines", () => {
  it("drops empty rows and formats prices", () => {
    expect(
      validateLines([
        { description: "  Tea  ", quantity: "2", amount: "1.5" },
        { description: " ", quantity: "1", amount: "" },
      ]),
    ).toEqual({
      ok: true,
      lines: [{ description: "Tea", quantity: "2", amount: "1.50" }],
    });
  });

  it("rejects a price that is not money", () => {
    expect(validateLines([{ description: "Tea", quantity: "1", amount: "free" }])).toEqual({
      ok: false,
      error: "Enter an amount like 12.50",
    });
  });
});

describe("sumLineAmounts", () => {
  it("multiplies quantity by the unit price", () => {
    expect(sumLineAmounts([{ description: "Tea", quantity: "2", amount: "1.50" }])).toBe(300);
  });

  it("returns null when a price cannot be read", () => {
    expect(sumLineAmounts([{ description: "Tea", quantity: "1", amount: "free" }])).toBeNull();
  });
});

describe("assignReceiptNo", () => {
  it("keeps a typed number and fills a blank one from the id", () => {
    expect(assignReceiptNo("  1042 ", "6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33")).toBe("1042");
    expect(assignReceiptNo("  ", "6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33")).toBe("R-6F1C3B2A");
  });
});
