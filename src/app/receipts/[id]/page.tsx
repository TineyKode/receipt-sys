import { notFound } from "next/navigation";
import { DeleteReceiptButton } from "@/components/delete-receipt-button";
import { ReceiptForm } from "@/components/receipt-form";
import { removeReceipt, updateReceipt } from "@/lib/actions";
import { getRepository } from "@/lib/db";
import { formatCents } from "@/lib/money";
import { linesFromJson } from "@/lib/print-details";
import { firstParam } from "@/lib/query";

export default async function ReceiptPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const receipt = getRepository().get(id);
  if (!receipt) notFound();
  const saved = firstParam((await searchParams).saved) === "1";

  return (
    <main>
      {saved ? <p className="banner">Saved.</p> : null}
      <div className="edit-bar">
        <p className="lede">
          {receipt.status === "confirmed" ? "Confirmed" : "Needs review"}
        </p>
        <DeleteReceiptButton action={removeReceipt.bind(null, id)} />
      </div>
      <ReceiptForm
        action={updateReceipt.bind(null, id)}
        heading={receipt.merchant}
        lede="Change a detail and the preview updates before you print."
        imageUrl={receipt.imagePath ? `/receipts/${receipt.id}/image` : null}
        initialLines={linesFromJson(receipt.linesJson)}
        initial={{
          merchant: receipt.merchant,
          purchasedOn: receipt.purchasedOn,
          total: formatCents(receipt.totalCents),
          tax: receipt.taxCents === null ? "" : formatCents(receipt.taxCents),
          currency: receipt.currency,
          category: receipt.category ?? "",
          receiptNo: receipt.receiptNo ?? "",
          address: receipt.address ?? "",
          phone: receipt.phone ?? "",
          taxPin: receipt.taxPin ?? "",
          customer: receipt.customer ?? "",
          paymentMethod: receipt.paymentMethod ?? "",
          note: receipt.note ?? "",
        }}
      />
    </main>
  );
}
