import Link from "next/link";
import { getRepository } from "@/lib/db";
import { exportHref, firstParam, listHref } from "@/lib/query";
import { formatCents } from "@/lib/money";
import { filterReceipts, formatReceiptDate } from "@/lib/search";

const statuses = [
  { id: "all", label: "All" },
  { id: "needs_review", label: "Needs review" },
  { id: "confirmed", label: "Confirmed" },
];

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const query = firstParam(params.q).trim();
  const status = firstParam(params.status) || "all";
  const receipts = filterReceipts(getRepository().list(), query, status);

  return (
    <main>
      <h1 className="page-title">Receipts</h1>
      <p className="lede">Search by business, date, or amount. Open one to preview and print it.</p>
      <form className="search" action="/" method="get">
        <input name="q" defaultValue={query} placeholder="Cafe, 2026-03, 12.50" aria-label="Search receipts" />
        {status !== "all" ? <input type="hidden" name="status" value={status} /> : null}
        <button className="btn-secondary" type="submit">
          Search
        </button>
      </form>
      <div className="filters">
        {statuses.map((item) => (
          <Link key={item.id} href={listHref(query, item.id)} aria-current={item.id === status ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
        <a href={exportHref(query, status)}>Download this list</a>
      </div>
      {receipts.length === 0 ? (
        <p className="empty">
          {query || status !== "all"
            ? "No receipts match that search."
            : "No receipts yet. Add one, check the preview, then print it."}
        </p>
      ) : (
        <div className="card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Business</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {receipts.map((receipt) => (
                <tr key={receipt.id}>
                  <td>
                    <Link href={`/receipts/${receipt.id}`}>{receipt.merchant}</Link>
                    {receipt.category ? <div className="meta">{receipt.category}</div> : null}
                  </td>
                  <td>{formatReceiptDate(receipt.purchasedOn)}</td>
                  <td>
                    {receipt.currency} {formatCents(receipt.totalCents)}
                  </td>
                  <td>
                    <span className="status">
                      <span className={receipt.status === "confirmed" ? "dot dot-ok" : "dot"} />
                      {receipt.status === "confirmed" ? "Confirmed" : "Needs review"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
