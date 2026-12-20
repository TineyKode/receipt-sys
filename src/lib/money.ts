export type MoneyParse =
  | { ok: true; cents: number }
  | { ok: false; error: string };

export function parseMoneyToCents(input: string): MoneyParse {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Enter an amount" };
  if (trimmed.startsWith("-")) {
    return { ok: false, error: "Amount cannot be negative" };
  }

  const cleaned = trimmed.replace(/^\$/, "").replace(/,/g, "");
  if (/^\d+\.\d{3,}$/.test(cleaned)) {
    return { ok: false, error: "Use at most two decimal places" };
  }
  if (!/^(?:\d+|\d+\.\d{1,2}|\.\d{1,2})$/.test(cleaned)) {
    return { ok: false, error: "Enter an amount like 12.50" };
  }

  const [whole, fraction = ""] = cleaned.split(".");
  const cents = Number(whole || "0") * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(cents)) {
    return { ok: false, error: "Amount is too large" };
  }
  return { ok: true, cents };
}

export function formatCents(cents: number): string {
  const whole = Math.trunc(Math.abs(cents) / 100);
  const fraction = String(Math.abs(cents) % 100).padStart(2, "0");
  return `${cents < 0 ? "-" : ""}${whole}.${fraction}`;
}
