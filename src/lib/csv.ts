import { formatCents } from "./money";
import type { ReceiptListItem } from "./search";

function cell(value: string): string {
  if (/[",\r\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

export function receiptsToCsv(receipts: ReceiptListItem[]): string {
  const header = "id,merchant,date,total,tax,currency,category,status";
  const lines = receipts.map((item) =>
    [
      item.id,
      item.merchant,
      item.purchasedOn,
      formatCents(item.totalCents),
      item.taxCents === null ? "" : formatCents(item.taxCents),
      item.currency,
      item.category ?? "",
      item.status,
    ]
      .map(cell)
      .join(","),
  );
  return `\uFEFF${[header, ...lines].join("\r\n")}\r\n`;
}
