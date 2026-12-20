import "server-only";
import { Grok } from "@grok/sdk";
import { extractReceipt, type ExtractionClient, type ExtractionImage } from "./extraction";

export function readReceiptPhoto(image: ExtractionImage) {
  if (!process.env.XAI_API_KEY) return null;
  const client = new Grok();
  const extractionClient: ExtractionClient = {
    responses: {
      create: (body) => client.responses.create(body),
    },
  };
  return extractReceipt(extractionClient, image);
}
