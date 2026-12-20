import { getRepository } from "@/lib/db";
import { receiptsToCsv } from "@/lib/csv";
import { filterReceipts } from "@/lib/search";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const receipts = filterReceipts(
    getRepository().list(),
    url.searchParams.get("q") ?? "",
    url.searchParams.get("status") ?? "all",
  );
  return new Response(receiptsToCsv(receipts), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="receipts.csv"',
    },
  });
}
