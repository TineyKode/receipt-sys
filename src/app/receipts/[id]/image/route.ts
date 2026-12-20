import { getImageStore, getRepository } from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const receipt = getRepository().get(id);
  if (!receipt?.imagePath) return new Response("Not found", { status: 404 });
  const image = await getImageStore().read(receipt.imagePath);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.mediaType,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
