import { formatCents, parseMoneyToCents } from "./money";
import type { ReceiptStatus } from "./receipt";

export type ReceiptListItem = {
  id: string;
  merchant: string;
  purchasedOn: string;
  totalCents: number;
  taxCents: number | null;
  currency: string;
  category: string | null;
  status: ReceiptStatus;
};

export function filterReceipts(
  receipts: ReceiptListItem[],
  query: string,
  status: string,
): ReceiptListItem[] {
  const wanted = status.trim() || "all";
  const byStatus =
    wanted === "all"
      ? receipts
      : wanted === "needs_review" || wanted === "confirmed"
        ? receipts.filter((item) => item.status === wanted)
        : [];

  const needle = query.trim().toLowerCase();
  if (!needle) return byStatus;

  const amount = parseMoneyToCents(query.trim());
  return byStatus.filter((item) => {
    const formatted = formatCents(item.totalCents);
    return (
      item.merchant.toLowerCase().includes(needle) ||
      item.purchasedOn.toLowerCase().includes(needle) ||
      item.currency.toLowerCase().includes(needle) ||
      (item.category ?? "").toLowerCase().includes(needle) ||
      formatted.includes(needle) ||
      (amount.ok && amount.cents === item.totalCents)
    );
  });
}

export function formatReceiptDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
