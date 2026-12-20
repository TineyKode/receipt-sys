export type SaveErrors = {
  merchant?: string;
  purchasedOn?: string;
  total?: string;
  tax?: string;
  currency?: string;
  category?: string;
  status?: string;
  image?: string;
  receiptNo?: string;
  address?: string;
  phone?: string;
  taxPin?: string;
  customer?: string;
  paymentMethod?: string;
  note?: string;
  lines?: string;
};

export type FormState = {
  errors: SaveErrors;
  message: string | null;
};

export const emptyFormState: FormState = { errors: {}, message: null };
