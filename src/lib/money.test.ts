import { describe, expect, it } from "vitest";
import { formatCents, parseMoneyToCents } from "./money";

describe("parseMoneyToCents", () => {
  it("parses a dollar amount with cents", () => {
    expect(parseMoneyToCents("12.50")).toEqual({ ok: true, cents: 1250 });
  });

  it("parses a whole number as dollars", () => {
    expect(parseMoneyToCents("12")).toEqual({ ok: true, cents: 1200 });
  });

  it("accepts a leading dollar sign and thousands separators", () => {
    expect(parseMoneyToCents("$1,250.00")).toEqual({ ok: true, cents: 125000 });
  });

  it("accepts a single decimal digit", () => {
    expect(parseMoneyToCents("12.5")).toEqual({ ok: true, cents: 1250 });
  });

  it("rejects an empty amount", () => {
    expect(parseMoneyToCents("  ")).toEqual({
      ok: false,
      error: "Enter an amount",
    });
  });

  it("rejects letters", () => {
    expect(parseMoneyToCents("12 dollars")).toEqual({
      ok: false,
      error: "Enter an amount like 12.50",
    });
  });

  it("rejects more than two decimal places", () => {
    expect(parseMoneyToCents("12.555")).toEqual({
      ok: false,
      error: "Use at most two decimal places",
    });
  });

  it("rejects a negative amount", () => {
    expect(parseMoneyToCents("-1.00")).toEqual({
      ok: false,
      error: "Amount cannot be negative",
    });
  });
});

describe("formatCents", () => {
  it("formats cents with two decimals", () => {
    expect(formatCents(1250)).toBe("12.50");
    expect(formatCents(5)).toBe("0.05");
    expect(formatCents(0)).toBe("0.00");
  });
});
