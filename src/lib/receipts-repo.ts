import type Database from "better-sqlite3";
import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import type { ReceiptListItem } from "./search";
import { receiptsTable } from "./schema";

export type ReceiptRecord = ReceiptListItem & {
  imagePath: string | null;
  receiptNo: string | null;
  address: string | null;
  phone: string | null;
  taxPin: string | null;
  customer: string | null;
  paymentMethod: string | null;
  note: string | null;
  linesJson: string | null;
  createdAt: string;
  updatedAt: string;
};

const CREATE_TABLE = `
  CREATE TABLE IF NOT EXISTS receipts (
    id TEXT PRIMARY KEY,
    merchant TEXT NOT NULL,
    purchased_on TEXT NOT NULL,
    total_cents INTEGER NOT NULL,
    tax_cents INTEGER,
    currency TEXT NOT NULL,
    category TEXT,
    status TEXT NOT NULL,
    image_path TEXT,
    receipt_no TEXT,
    address TEXT,
    phone TEXT,
    tax_pin TEXT,
    customer TEXT,
    payment_method TEXT,
    note TEXT,
    lines_json TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`;

const PRINT_COLUMNS = [
  ["receipt_no", "TEXT"],
  ["address", "TEXT"],
  ["phone", "TEXT"],
  ["tax_pin", "TEXT"],
  ["customer", "TEXT"],
  ["payment_method", "TEXT"],
  ["note", "TEXT"],
  ["lines_json", "TEXT"],
] as const;

export function createReceiptRepository(sqlite: Database.Database) {
  sqlite.exec(CREATE_TABLE);
  const existing = new Set(
    (sqlite.prepare("PRAGMA table_info(receipts)").all() as { name: string }[]).map((column) => column.name),
  );
  for (const [name, type] of PRINT_COLUMNS) {
    if (!existing.has(name)) sqlite.exec(`ALTER TABLE receipts ADD COLUMN ${name} ${type}`);
  }
  const db = drizzle(sqlite, { schema: { receiptsTable } });

  return {
    insert(record: ReceiptRecord): void {
      db.insert(receiptsTable).values(record).run();
    },

    update(record: ReceiptRecord): boolean {
      const result = db
        .update(receiptsTable)
        .set(record)
        .where(eq(receiptsTable.id, record.id))
        .run();
      return result.changes > 0;
    },

    delete(id: string): ReceiptRecord | null {
      const existing = this.get(id);
      if (!existing) return null;
      db.delete(receiptsTable).where(eq(receiptsTable.id, id)).run();
      return existing;
    },

    get(id: string): ReceiptRecord | null {
      const row = db.select().from(receiptsTable).where(eq(receiptsTable.id, id)).get();
      return row ?? null;
    },

    list(): ReceiptRecord[] {
      return db
        .select()
        .from(receiptsTable)
        .orderBy(desc(receiptsTable.purchasedOn), desc(receiptsTable.createdAt))
        .all();
    },
  };
}

export type ReceiptRepository = ReturnType<typeof createReceiptRepository>;
