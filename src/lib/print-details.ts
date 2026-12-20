import { formatCents, parseMoneyToCents } from "./money";

export type PrintLine = {
  description: string;
  quantity: string;
  amount: string;
};

export type StoredLine = {
  description: string;
  quantity: string;
  amount: string;
};

export function validateLines(
  lines: PrintLine[],
): { ok: true; lines: StoredLine[] } | { ok: false; error: string } {
  const stored: StoredLine[] = [];
  for (const line of lines) {
    const description = line.description.trim();
    const amountText = line.amount.trim();
    const quantityText = line.quantity.trim() || "1";
    if (!description && !amountText) continue;
    if (!description) return { ok: false, error: "Enter a description for each line" };
    if (!/^[1-9]\d{0,3}$/.test(quantityText)) {
      return { ok: false, error: "Quantity must be a whole number from 1 to 9999" };
    }
    if (!amountText) return { ok: false, error: "Enter a price for each line" };
    const amount = parseMoneyToCents(amountText);
    if (!amount.ok) return { ok: false, error: amount.error };
    stored.push({
      description: description.slice(0, 80),
      quantity: quantityText,
      amount: formatCents(amount.cents),
    });
    if (stored.length > 12) return { ok: false, error: "Use 12 lines or fewer" };
  }
  return { ok: true, lines: stored };
}

export function sumLineAmounts(lines: PrintLine[]): number | null {
  let sum = 0;
  let any = false;
  for (const line of lines) {
    if (!line.amount.trim()) continue;
    const amount = parseMoneyToCents(line.amount);
    const quantity = Number(line.quantity.trim() || "1");
    if (!amount.ok || !Number.isInteger(quantity) || quantity < 1) return null;
    sum += amount.cents * quantity;
    any = true;
  }
  return any && Number.isSafeInteger(sum) ? sum : any ? null : null;
}

export function assignReceiptNo(entered: string, id: string): string {
  const trimmed = entered.trim();
  if (trimmed) return trimmed.slice(0, 40);
  return `R-${id.slice(0, 8).toUpperCase()}`;
}

export function linesToJson(lines: StoredLine[]): string | null {
  return lines.length ? JSON.stringify(lines) : null;
}

export function linesFromJson(raw: string | null): PrintLine[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item as Record<string, unknown>;
      if (typeof row.description !== "string") return [];
      return [
        {
          description: row.description,
          quantity: typeof row.quantity === "string" ? row.quantity : "1",
          amount: typeof row.amount === "string" ? row.amount : "",
        },
      ];
    });
  } catch {
    return [];
  }
}
