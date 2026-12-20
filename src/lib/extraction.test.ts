import { describe, expect, it } from "vitest";
import { extractReceipt, normalizeExtraction } from "./extraction";

describe("normalizeExtraction", () => {
  it("keeps usable fields and drops the rest", () => {
    expect(
      normalizeExtraction({
        merchant: "  Cafe Nero  ",
        date: "2026-03-02",
        total: "$12.5",
        tax: "",
        currency: "usd",
        category: "Meals",
      }),
    ).toEqual({
      merchant: "Cafe Nero",
      purchasedOn: "2026-03-02",
      total: "12.50",
      tax: "",
      currency: "USD",
      category: "Meals",
    });
  });

  it("returns blanks when the model payload is unusable", () => {
    expect(normalizeExtraction({ date: "March 2", total: "free", currency: "US" })).toEqual({
      merchant: "",
      purchasedOn: "",
      total: "",
      tax: "",
      currency: "",
      category: "",
    });
  });
});

describe("extractReceipt", () => {
  it("sends the image to Grok and normalizes the structured reply", async () => {
    const calls: unknown[] = [];
    const client = {
      responses: {
        create: async (body: unknown) => {
          calls.push(body);
          return {
            toJson: () => ({
              merchant: "City Market",
              date: "2026-01-15",
              total: "48.00",
              tax: "3.00",
              currency: "USD",
              category: "Groceries",
            }),
          };
        },
      },
    };

    const fields = await extractReceipt(client, {
      bytes: Buffer.from("image"),
      mediaType: "image/jpeg",
    });

    expect(fields.merchant).toBe("City Market");
    expect(fields.total).toBe("48.00");
    const body = calls[0] as {
      model: string;
      store: boolean;
      input: Array<{ role: string; content: Array<{ type: string; image_url?: string }> }>;
    };
    expect(body.model).toBe("grok-4.7");
    expect(body.store).toBe(false);
    const image = body.input[0]?.content.find((part) => part.type === "input_image");
    expect(image?.image_url).toBe(
      `data:image/jpeg;base64,${Buffer.from("image").toString("base64")}`,
    );
  });
});
