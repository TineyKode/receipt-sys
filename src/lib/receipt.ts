import { parseMoneyToCents } from "./money";
import { linesToJson, validateLines, type PrintLine } from "./print-details";

export type ReceiptStatus = "needs_review" | "confirmed";

export type ReceiptInput = {
  merchant: string;
  purchasedOn: string;
  total: string;
  tax: string;
  currency: string;
  category: string;
  status: string;
  receiptNo?: string;
  address?: string;
  phone?: string;
  taxPin?: string;
  customer?: string;
  paymentMethod?: string;
  note?: string;
  lines?: PrintLine[];
};

export type ReceiptDraft = {
  merchant: string;
  purchasedOn: string;
  totalCents: number;
  taxCents: number | null;
  currency: string;
  category: string | null;
  status: ReceiptStatus;
  receiptNo: string | null;
  address: string | null;
  phone: string | null;
  taxPin: string | null;
  customer: string | null;
  paymentMethod: string | null;
  note: string | null;
  linesJson: string | null;
};

export type FieldErrors = Partial<
  Record<
    | "merchant"
    | "purchasedOn"
    | "total"
    | "tax"
    | "currency"
    | "category"
    | "status"
    | "receiptNo"
    | "address"
    | "phone"
    | "taxPin"
    | "customer"
    | "paymentMethod"
    | "note"
    | "lines",
    string
  >
>;

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1990 || year > 2100) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function validateReceipt(
  input: ReceiptInput,
): { ok: true; value: ReceiptDraft } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const merchant = input.merchant.trim();
  if (!merchant) errors.merchant = "Enter the merchant";
  else if (merchant.length > 200) {
    errors.merchant = "Merchant must be 200 characters or fewer";
  }

  const purchasedOn = input.purchasedOn.trim();
  if (!isIsoDate(purchasedOn)) errors.purchasedOn = "Use a real date";

  const total = parseMoneyToCents(input.total);
  if (!total.ok) errors.total = total.error;

  const taxText = input.tax.trim();
  let taxCents: number | null = null;
  if (taxText) {
    const tax = parseMoneyToCents(taxText);
    if (!tax.ok) errors.tax = tax.error;
    else taxCents = tax.cents;
  }

  const currency = input.currency.trim().toUpperCase() || "USD";
  if (!/^[A-Z]{3}$/.test(currency)) {
    errors.currency = "Use a 3-letter currency code";
  }

  const categoryText = input.category.trim();
  if (categoryText.length > 80) {
    errors.category = "Category must be 80 characters or fewer";
  }

  const status: ReceiptStatus | null =
    input.status === "needs_review" || input.status === "confirmed" ? input.status : null;
  if (!status) errors.status = "Choose review or confirmed";

  const receiptNo = optionalText(input.receiptNo, 40, "Receipt number must be 40 characters or fewer");
  const address = optionalText(input.address, 160, "Address must be 160 characters or fewer");
  const phone = optionalText(input.phone, 40, "Phone must be 40 characters or fewer");
  const taxPin = optionalText(input.taxPin, 20, "Tax PIN must be 20 characters or fewer");
  const customer = optionalText(input.customer, 120, "Customer must be 120 characters or fewer");
  const paymentMethod = optionalText(input.paymentMethod, 40, "Payment must be 40 characters or fewer");
  const note = optionalText(input.note, 200, "Note must be 200 characters or fewer");
  if (!receiptNo.ok) errors.receiptNo = receiptNo.error;
  if (!address.ok) errors.address = address.error;
  if (!phone.ok) errors.phone = phone.error;
  if (!taxPin.ok) errors.taxPin = taxPin.error;
  if (!customer.ok) errors.customer = customer.error;
  if (!paymentMethod.ok) errors.paymentMethod = paymentMethod.error;
  if (!note.ok) errors.note = note.error;

  const lines = validateLines(input.lines ?? []);
  if (!lines.ok) errors.lines = lines.error;

  if (Object.keys(errors).length > 0 || !total.ok || !status || !lines.ok) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      merchant,
      purchasedOn,
      totalCents: total.cents,
      taxCents,
      currency,
      category: categoryText || null,
      status,
      receiptNo: receiptNo.ok ? receiptNo.value : null,
      address: address.ok ? address.value : null,
      phone: phone.ok ? phone.value : null,
      taxPin: taxPin.ok ? taxPin.value : null,
      customer: customer.ok ? customer.value : null,
      paymentMethod: paymentMethod.ok ? paymentMethod.value : null,
      note: note.ok ? note.value : null,
      linesJson: linesToJson(lines.lines),
    },
  };
}

function optionalText(
  value: string | undefined,
  max: number,
  message: string,
): { ok: true; value: string | null } | { ok: false; error: string } {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return { ok: true, value: null };
  if (trimmed.length > max) return { ok: false, error: message };
  return { ok: true, value: trimmed };
}
