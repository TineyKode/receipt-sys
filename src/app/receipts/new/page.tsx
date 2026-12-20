import { connection } from "next/server";
import { ReceiptForm } from "@/components/receipt-form";
import { createReceipt } from "@/lib/actions";

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default async function NewReceiptPage() {
  await connection();
  return (
    <main>
      <ReceiptForm
        action={createReceipt}
        heading="New receipt"
        lede="Type the print details. The paper on the right updates as you go."
        imageUrl={null}
        initialLines={[{ description: "", quantity: "1", amount: "" }]}
        initial={{
          merchant: "",
          purchasedOn: today(),
          total: "",
          tax: "",
          currency: "KES",
          category: "",
          receiptNo: "",
          address: "",
          phone: "",
          taxPin: "",
          customer: "",
          paymentMethod: "Cash",
          note: "Thank you",
        }}
      />
    </main>
  );
}
