import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createImageStore } from "./images";

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function tempStore() {
  const dir = await mkdtemp(path.join(os.tmpdir(), "receipt-images-"));
  dirs.push(dir);
  return { dir, store: createImageStore(dir) };
}

const id = "6f1c3b2a-8e0d-4a7b-9c11-2b6e4d0a1f33";

describe("createImageStore", () => {
  it("saves a receipt image under the data directory and reads it back", async () => {
    const { dir, store } = await tempStore();
    const relative = await store.save(id, Buffer.from("jpeg-bytes"), "image/jpeg");
    expect(relative).toBe(`uploads/${id}.jpg`);
    const stored = await readFile(path.join(dir, relative));
    expect(stored.toString()).toBe("jpeg-bytes");
    expect(await store.read(relative)).toEqual({
      bytes: Buffer.from("jpeg-bytes"),
      mediaType: "image/jpeg",
    });
  });

  it("refuses a path that escapes the data directory", async () => {
    const { store } = await tempStore();
    expect(await store.read("../secret.txt")).toBeNull();
  });

  it("removes a stored image", async () => {
    const { store } = await tempStore();
    const relative = await store.save(id, Buffer.from("png"), "image/png");
    await store.remove(relative);
    expect(await store.read(relative)).toBeNull();
  });
});
