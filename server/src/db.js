import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';

const SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS orders (
  number           TEXT PRIMARY KEY,
  currency         TEXT NOT NULL,
  payer_name       TEXT NOT NULL,
  payer_inn        TEXT,
  payer_kpp        TEXT,
  payer_address    TEXT,
  payer_email      TEXT,
  payer_note       TEXT,
  invoice_number   TEXT,
  invoice_file     TEXT,
  invoice_note     TEXT,
  declared_total_kopecks INTEGER
);

CREATE TABLE IF NOT EXISTS order_items (
  order_number        TEXT NOT NULL REFERENCES orders(number) ON DELETE CASCADE,
  id                  INTEGER NOT NULL,
  client_name         TEXT NOT NULL,
  supplier_name       TEXT,
  supplier_sku        TEXT,
  quantity            REAL NOT NULL,
  unit                TEXT NOT NULL,
  unit_price_kopecks  INTEGER,
  line_total_kopecks  INTEGER,
  shipping_eta        TEXT,
  status              TEXT NOT NULL CHECK (status IN ('matched', 'pending')),
  PRIMARY KEY (order_number, id)
);
`;

export function openDb(file) {
  const db = new DatabaseSync(file);
  db.exec(SCHEMA);
  return db;
}

/**
 * Загружает учебную заявку из JSON. Выполняется при каждом старте:
 * данные демо всегда возвращаются к исходному состоянию.
 */
export function seedFromJson(db, jsonPath) {
  const order = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  const insertOrder = db.prepare(`
    INSERT INTO orders (number, currency, payer_name, payer_inn, payer_kpp, payer_address,
      payer_email, payer_note, invoice_number, invoice_file, invoice_note, declared_total_kopecks)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_number, id, client_name, supplier_name, supplier_sku, quantity,
      unit, unit_price_kopecks, line_total_kopecks, shipping_eta, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM orders WHERE number = ?').run(order.number);
    const { payer, invoice } = order;
    insertOrder.run(
      order.number, order.currency, payer.name, payer.inn, payer.kpp, payer.address,
      payer.email, payer.note, invoice?.number ?? null, invoice?.filename ?? null,
      invoice?.note ?? null, order.totalKopecks,
    );
    for (const it of order.items) {
      insertItem.run(
        order.number, it.id, it.clientName, it.supplierName, it.supplierSku, it.quantity,
        it.unit, it.unitPriceKopecks, it.lineTotalKopecks, it.shippingEta, it.status,
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function findOrder(db, number) {
  const row = db.prepare('SELECT * FROM orders WHERE number = ?').get(number);
  if (!row) return null;
  const items = db
    .prepare('SELECT * FROM order_items WHERE order_number = ? ORDER BY id')
    .all(number);

  return {
    number: row.number,
    currency: row.currency,
    declaredTotalKopecks: row.declared_total_kopecks,
    payer: {
      name: row.payer_name,
      inn: row.payer_inn,
      kpp: row.payer_kpp,
      address: row.payer_address,
      email: row.payer_email,
      note: row.payer_note,
    },
    invoice: {
      number: row.invoice_number,
      filename: row.invoice_file,
      note: row.invoice_note,
    },
    items: items.map((it) => ({
      id: it.id,
      clientName: it.client_name,
      supplierName: it.supplier_name,
      supplierSku: it.supplier_sku,
      quantity: it.quantity,
      unit: it.unit,
      unitPriceKopecks: it.unit_price_kopecks,
      lineTotalKopecks: it.line_total_kopecks,
      shippingEta: it.shipping_eta,
      status: it.status,
    })),
  };
}
