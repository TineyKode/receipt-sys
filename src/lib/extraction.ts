import { parseMoneyToCents, formatCents } from "./money";
import { isIsoDate } from "./receipt";

export type ExtractedFields = {
  merchant: string;
  purchasedOn: string;
  total: string;
  tax: string;
  currency: string;
  category: string;
};

export type ExtractionImage = {
  bytes: Buffer;
  mediaType: string;
};

export type ExtractionClient = {
  responses: {
    create: (body: {
      model: string;
      store: boolean;
      stream: false;
      input: Array<{
        role: "user";
        content: Array<
          | { type: "input_image"; image_url: string; detail: "high" }
          | { type: "input_text"; text: string }
        >;
      }>;
      text: {
        format: {
          type: "json_schema";
          name: string;
          schema: Record<string, unknown>;
        };
      };
    }) => Promise<{ toJson: () => unknown }>;
  };
};

const receiptSchema = {
  type: "object",
  properties: {
    merchant: {
      type: "string",
      description: "Store or restaurant name. Empty string if it is unreadable.",
    },
    date: {
      type: "string",
      description: "Purchase date as YYYY-MM-DD. Empty string if it is unreadable.",
    },
    total: {
      type: "string",
      description: "Total paid, such as 12.50. Empty string if it is unreadable.",
    },
    tax: {
      type: "string",
      description: "Tax amount, such as 1.00. Empty string if it is not shown.",
    },
    currency: {
      type: "string",
      description: "Three-letter currency code such as USD. Empty string if it is unreadable.",
    },
    category: {
      type: "string",
      description: "One of Groceries, Meals, Transport, Office, or Other. Empty string if unclear.",
    },
  },
  required: ["merchant", "date", "total", "tax", "currency", "category"],
  additionalProperties: false,
};

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function moneyOrBlank(value: string): string {
  if (!value) return "";
  const parsed = parseMoneyToCents(value);
  return parsed.ok ? formatCents(parsed.cents) : "";
}

export function normalizeExtraction(raw: unknown): ExtractedFields {
  const record =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const merchant = asText(record.merchant).slice(0, 200);
  const date = asText(record.date);
  const currency = asText(record.currency).toUpperCase();
  const category = asText(record.category).slice(0, 80);

  return {
    merchant,
    purchasedOn: isIsoDate(date) ? date : "",
    total: moneyOrBlank(asText(record.total)),
    tax: moneyOrBlank(asText(record.tax)),
    currency: /^[A-Z]{3}$/.test(currency) ? currency : "",
    category,
  };
}

export async function extractReceipt(
  client: ExtractionClient,
  image: ExtractionImage,
): Promise<ExtractedFields> {
  const response = await client.responses.create({
    model: "grok-4.7",
    store: false,
    stream: false,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_image",
            image_url: `data:${image.mediaType};base64,${image.bytes.toString("base64")}`,
            detail: "high",
          },
          {
            type: "input_text",
            text: "Read this receipt photo. Extract the merchant, purchase date, total, tax, currency, and a short category. Use an empty string for any field you cannot see.",
          },
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "receipt",
        schema: receiptSchema,
      },
    },
  });

  return normalizeExtraction(response.toJson());
}
