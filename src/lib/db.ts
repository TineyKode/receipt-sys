import "server-only";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { createImageStore, type ImageStore } from "./images";
import { createReceiptRepository, type ReceiptRepository } from "./receipts-repo";

const globalStore = globalThis as unknown as {
  receiptDb?: Database.Database;
  receiptRepo?: ReceiptRepository;
  receiptImages?: ImageStore;
};

export function dataDir(): string {
  return process.env.RECEIPT_DATA_DIR ?? path.join(process.cwd(), "data");
}

export function getRepository(): ReceiptRepository {
  if (!globalStore.receiptRepo) {
    fs.mkdirSync(dataDir(), { recursive: true });
    const sqlite = new Database(path.join(dataDir(), "receipts.sqlite"));
    sqlite.pragma("journal_mode = WAL");
    globalStore.receiptDb = sqlite;
    globalStore.receiptRepo = createReceiptRepository(sqlite);
  }
  return globalStore.receiptRepo;
}

export function getImageStore(): ImageStore {
  if (!globalStore.receiptImages) {
    fs.mkdirSync(dataDir(), { recursive: true });
    globalStore.receiptImages = createImageStore(dataDir());
  }
  return globalStore.receiptImages;
}
