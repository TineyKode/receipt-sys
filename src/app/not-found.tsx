import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1 className="page-title">Receipt not found</h1>
      <p className="lede">That receipt is not in the book.</p>
      <Link className="btn" href="/">
        Back to receipts
      </Link>
    </main>
  );
}
