"use client";

import { useActionState, useState } from "react";
import { ReceiptPreview } from "@/components/receipt-preview";
import { extractFromImage } from "@/lib/actions";
import { emptyFormState, type FormState } from "@/lib/form-state";
import { formatCents, parseMoneyToCents } from "@/lib/money";
import { sumLineAmounts, type PrintLine } from "@/lib/print-details";

export type ReceiptFormValues = {
  merchant: string;
  purchasedOn: string;
  total: string;
  tax: string;
  currency: string;
  category: string;
  receiptNo: string;
  address: string;
  phone: string;
  taxPin: string;
  customer: string;
  paymentMethod: string;
  note: string;
};

type ReceiptFormProps = {
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  initial: ReceiptFormValues;
  initialLines: PrintLine[];
  imageUrl: string | null;
  heading: string;
  lede: string;
};

const payments = ["Cash", "Card", "M-Pesa", "Bank"];
const currencies = ["USD", "EUR", "GBP", "KES"];

const emptyLine: PrintLine = { description: "", quantity: "1", amount: "" };

export function ReceiptForm({ action, initial, initialLines, imageUrl, heading, lede }: ReceiptFormProps) {
  const [state, submit, pending] = useActionState(action, emptyFormState);
  const [fields, setFields] = useState(initial);
  const [lines, setLines] = useState(initialLines.length ? initialLines : [emptyLine]);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const [readNote, setReadNote] = useState<string | null>(null);

  function update(name: keyof ReceiptFormValues, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
  }

  function updateLine(index: number, name: keyof PrintLine, value: string) {
    setLines((current) => current.map((line, lineIndex) => (lineIndex === index ? { ...line, [name]: value } : line)));
  }

  async function onRead() {
    if (!file) {
      setReadError("Choose a photo first.");
      return;
    }
    setReading(true);
    setReadError(null);
    const data = new FormData();
    data.set("image", file);
    let result: Awaited<ReturnType<typeof extractFromImage>>;
    try {
      result = await extractFromImage(data);
    } catch {
      setReading(false);
      setReadError("Could not read this receipt. Type the fields instead.");
      return;
    }
    setReading(false);
    if (!result.ok) {
      setReadError(result.error);
      return;
    }
    setFields((current) => ({
      ...current,
      merchant: result.fields.merchant || current.merchant,
      purchasedOn: result.fields.purchasedOn || current.purchasedOn,
      total: result.fields.total || current.total,
      tax: result.fields.tax || current.tax,
      currency: result.fields.currency || current.currency,
      category: result.fields.category || current.category,
    }));
    const found = Object.values(result.fields).some((value) => value.trim() !== "");
    setReadNote(
      found
        ? "Check the preview, then print or confirm."
        : "Nothing on this photo could be read. Type the fields instead.",
    );
  }

  const shown = preview ?? imageUrl;
  const errors = state.errors;
  const items = sumLineAmounts(lines);
  const total = parseMoneyToCents(fields.total);
  const itemsDiffer = items !== null && total.ok && items !== total.cents;

  return (
    <form action={submit} className="editor">
      <div className="editor-fields no-print">
        <div className="card-block">
          <h1>{heading}</h1>
          <p className="lede">{lede}</p>
        </div>

        <div className="card-block">
          <h2>Print details</h2>
          <div className="fields">
            <label>
              Receipt number
              <input name="receiptNo" value={fields.receiptNo} onChange={(event) => update("receiptNo", event.target.value)} placeholder="Assigned if you leave this blank" />
              {errors.receiptNo ? <span className="error">{errors.receiptNo}</span> : null}
            </label>
            <label>
              Business name
              <input name="merchant" value={fields.merchant} onChange={(event) => update("merchant", event.target.value)} autoComplete="organization" />
              {errors.merchant ? <span className="error">{errors.merchant}</span> : null}
            </label>
            <label>
              Address
              <input name="address" value={fields.address} onChange={(event) => update("address", event.target.value)} />
              {errors.address ? <span className="error">{errors.address}</span> : null}
            </label>
            <label>
              Phone
              <input name="phone" value={fields.phone} onChange={(event) => update("phone", event.target.value)} />
              {errors.phone ? <span className="error">{errors.phone}</span> : null}
            </label>
            <label>
              Tax PIN
              <input name="taxPin" value={fields.taxPin} onChange={(event) => update("taxPin", event.target.value)} />
              {errors.taxPin ? <span className="error">{errors.taxPin}</span> : null}
            </label>
            <label>
              Customer
              <input name="customer" value={fields.customer} onChange={(event) => update("customer", event.target.value)} />
              {errors.customer ? <span className="error">{errors.customer}</span> : null}
            </label>
            <label>
              Date
              <input name="purchasedOn" type="date" value={fields.purchasedOn} onChange={(event) => update("purchasedOn", event.target.value)} />
              {errors.purchasedOn ? <span className="error">{errors.purchasedOn}</span> : null}
            </label>
            <label>
              Payment
              <input name="paymentMethod" list="payments" value={fields.paymentMethod} onChange={(event) => update("paymentMethod", event.target.value)} />
              <datalist id="payments">
                {payments.map((payment) => (
                  <option key={payment} value={payment} />
                ))}
              </datalist>
              {errors.paymentMethod ? <span className="error">{errors.paymentMethod}</span> : null}
            </label>
            <label>
              Category
              <input name="category" value={fields.category} onChange={(event) => update("category", event.target.value)} />
              {errors.category ? <span className="error">{errors.category}</span> : null}
            </label>
            <label>
              Currency
              <input name="currency" list="currencies" value={fields.currency} onChange={(event) => update("currency", event.target.value)} />
              <datalist id="currencies">
                {currencies.map((code) => (
                  <option key={code} value={code} />
                ))}
              </datalist>
              {errors.currency ? <span className="error">{errors.currency}</span> : null}
            </label>
          </div>
        </div>

        <div className="card-block">
          <h2>Lines</h2>
          <div className="line-table">
            {lines.map((line, index) => (
              <div className="line-row" key={index}>
                <input
                  name="lineDescription"
                  aria-label={`Line ${index + 1} description`}
                  placeholder="Description"
                  value={line.description}
                  onChange={(event) => updateLine(index, "description", event.target.value)}
                />
                <input
                  name="lineQuantity"
                  aria-label={`Line ${index + 1} quantity`}
                  inputMode="numeric"
                  value={line.quantity}
                  onChange={(event) => updateLine(index, "quantity", event.target.value)}
                />
                <input
                  name="lineAmount"
                  aria-label={`Line ${index + 1} price`}
                  inputMode="decimal"
                  placeholder="Price"
                  value={line.amount}
                  onChange={(event) => updateLine(index, "amount", event.target.value)}
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setLines((current) => (current.length === 1 ? [emptyLine] : current.filter((_, lineIndex) => lineIndex !== index)))}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="btn-secondary" onClick={() => setLines((current) => [...current, emptyLine])}>
            Add line
          </button>
          {errors.lines ? <p className="error">{errors.lines}</p> : null}
          <p className="hint">Price is for one. Quantity multiplies it on the preview.</p>
        </div>

        <div className="card-block">
          <div className="fields">
            <label>
              Tax
              <input name="tax" inputMode="decimal" placeholder="Optional" value={fields.tax} onChange={(event) => update("tax", event.target.value)} />
              {errors.tax ? <span className="error">{errors.tax}</span> : null}
            </label>
            <label>
              Total
              <input name="total" inputMode="decimal" placeholder="12.50" value={fields.total} onChange={(event) => update("total", event.target.value)} />
              {errors.total ? <span className="error">{errors.total}</span> : null}
            </label>
          </div>
          {itemsDiffer ? (
            <p className="hint">
              Lines add up to {fields.currency.trim().toUpperCase() || "USD"} {formatCents(items)}. The printed total stays the Total field.
            </p>
          ) : null}
          <label>
            Footer note
            <input name="note" value={fields.note} onChange={(event) => update("note", event.target.value)} placeholder="Thank you" />
            {errors.note ? <span className="error">{errors.note}</span> : null}
          </label>
        </div>

        <div className="card-block photo-row">
          <div className="photo-frame">
            {shown ? (
              // User uploads are served by our own route. next/image would require a remote loader.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shown} alt="Receipt source" />
            ) : (
              <p>No photo yet</p>
            )}
          </div>
          <div className="photo-actions">
            <label className="file-picker">
              Choose photo
              <input
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const next = event.target.files?.[0] ?? null;
                  setFile(next);
                  setReadError(null);
                  setReadNote(null);
                  if (preview) URL.revokeObjectURL(preview);
                  setPreview(next ? URL.createObjectURL(next) : null);
                }}
              />
            </label>
            <button type="button" className="btn-secondary" onClick={onRead} disabled={reading || pending}>
              {reading ? "Reading..." : "Read receipt"}
            </button>
            <p className="hint">The photo stays on this computer. It is not part of the printout.</p>
            {errors.image ? <p className="error">{errors.image}</p> : null}
            {readError ? <p className="error">{readError}</p> : null}
            {readNote ? <p className="note">{readNote}</p> : null}
          </div>
        </div>

        {state.message ? <p className="error">{state.message}</p> : null}
        {errors.status ? <p className="error">{errors.status}</p> : null}
        <div className="submit-row">
          <button type="submit" name="status" value="needs_review" className="btn-secondary" disabled={pending || reading}>
            Save for review
          </button>
          <button type="submit" name="status" value="confirmed" className="btn" disabled={pending || reading}>
            {pending ? "Saving..." : "Confirm receipt"}
          </button>
        </div>
      </div>

      <aside className="preview-column">
        <div className="preview-bar no-print">
          <p>Print preview</p>
          <button type="button" className="btn" onClick={() => window.print()}>
            Print
          </button>
        </div>
        <ReceiptPreview values={fields} lines={lines} />
      </aside>
    </form>
  );
}
