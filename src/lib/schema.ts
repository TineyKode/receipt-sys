import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const receiptsTable = sqliteTable("receipts", {
  id: text("id").primaryKey(),
  merchant: text("merchant").notNull(),
  purchasedOn: text("purchased_on").notNull(),
  totalCents: integer("total_cents").notNull(),
  taxCents: integer("tax_cents"),
  currency: text("currency").notNull(),
  category: text("category"),
  status: text("status", { enum: ["needs_review", "confirmed"] }).notNull(),
  imagePath: text("image_path"),
  receiptNo: text("receipt_no"),
  address: text("address"),
  phone: text("phone"),
  taxPin: text("tax_pin"),
  customer: text("customer"),
  paymentMethod: text("payment_method"),
  note: text("note"),
  linesJson: text("lines_json"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
