import { formatCents, parseMoneyToCents } from "@/lib/money";
import { sumLineAmounts, type PrintLine } from "@/lib/print-details";
import { isIsoDate } from "@/lib/receipt";
import { formatReceiptDate } from "@/lib/search";

export type PreviewValues = {
  merchant: string;
  purchasedOn: string;
  total: string;
  tax: string;
  currency: string;
  receiptNo: string;
  address: string;
  phone: string;
  taxPin: string;
  customer: string;
  paymentMethod: string;
  note: string;
};

function moneyOrRaw(value: string): string {
  const parsed = parseMoneyToCents(value);
  return parsed.ok ? formatCents(parsed.cents) : value.trim();
}

function lineTotal(line: PrintLine): string {
  const amount = parseMoneyToCents(line.amount);
  const quantity = Number(line.quantity.trim() || "1");
  if (!amount.ok || !Number.isInteger(quantity) || quantity < 1) return line.amount.trim();
  return formatCents(amount.cents * quantity);
}

export function ReceiptPreview({ values, lines }: { values: PreviewValues; lines: PrintLine[] }) {
  const visibleLines = lines.filter((line) => line.description.trim() || line.amount.trim());
  const items = sumLineAmounts(lines);
  const currency = values.currency.trim().toUpperCase() || "USD";
  const date = isIsoDate(values.purchasedOn) ? formatReceiptDate(values.purchasedOn) : values.purchasedOn.trim();

  return (
    <article className="receipt-sheet" aria-label="Receipt preview">
      <h2>{values.merchant.trim() || "Business name"}</h2>
      <p className="sheet-center">{values.address.trim() || "Address"}</p>
      <p className="sheet-center">{values.phone.trim() || "Phone"}</p>
      <p className="sheet-center">PIN {values.taxPin.trim() || "Tax PIN"}</p>
      <hr />
      <p className="sheet-row">
        <span>Receipt</span>
        <span>{values.receiptNo.trim() || "Draft"}</span>
      </p>
      <p className="sheet-row">
        <span>Date</span>
        <span>{date || "Date"}</span>
      </p>
      <p className="sheet-row">
        <span>Customer</span>
        <span>{values.customer.trim() || "Customer"}</span>
      </p>
      <p className="sheet-row">
        <span>Payment</span>
        <span>{values.paymentMethod.trim() || "Payment"}</span>
      </p>
      <hr />
      <p className="sheet-row sheet-head">
        <span>Item</span>
        <span>Amount</span>
      </p>
      {visibleLines.length === 0 ? (
        <p className="sheet-row">
          <span>No lines yet</span>
          <span />
        </p>
      ) : (
        visibleLines.map((line, index) => (
          <p className="sheet-row" key={`${line.description}-${index}`}>
            <span>
              {line.description.trim() || "Item"}
              {line.quantity.trim() && line.quantity.trim() !== "1" ? ` x${line.quantity.trim()}` : ""}
            </span>
            <span>{lineTotal(line)}</span>
          </p>
        ))
      )}
      <hr />
      {items !== null ? (
        <p className="sheet-row">
          <span>Items</span>
          <span>
            {currency} {formatCents(items)}
          </span>
        </p>
      ) : null}
      <p className="sheet-row">
        <span>Tax</span>
        <span>{values.tax.trim() ? moneyOrRaw(values.tax) : "0.00"}</span>
      </p>
      <p className="sheet-row sheet-total">
        <span>Total</span>
        <span>
          {currency} {values.total.trim() ? moneyOrRaw(values.total) : "0.00"}
        </span>
      </p>
      <hr />
      <p className="sheet-center">{values.note.trim() || "Thank you"}</p>
    </article>
  );
}
