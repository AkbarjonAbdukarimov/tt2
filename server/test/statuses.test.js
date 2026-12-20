import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, seedFromJson, findOrder } from '../src/db.js';
import { DEMO_STATES, DEFAULT_STATE, projectOrder } from '../src/statuses.js';

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data');
const db = openDb(':memory:');
seedFromJson(db, path.join(dataDir, 'order.json'));
const order = findOrder(db, '853933');

test('итог по оценённым позициям совпадает с учебными данными (131 786 ₽)', () => {
  const o = projectOrder(order, DEFAULT_STATE);
  assert.equal(o.totals.totalKopecks, 13178600);
  assert.equal(o.totals.totalKopecks, order.declaredTotalKopecks);
  assert.equal(o.totals.pricedCount, 9);
  assert.equal(o.totals.pendingCount, 1);
  assert.equal(o.totals.isFinal, false);
});

test('сумма строки = цена × количество', () => {
  for (const it of order.items.filter((i) => i.status === 'matched')) {
    assert.equal(it.unitPriceKopecks * it.quantity, it.lineTotalKopecks, `позиция ${it.id}`);
  }
});

test('необработанная позиция не имеет цены и не попадает в итог', () => {
  const o = projectOrder(order, DEFAULT_STATE);
  const pending = o.items.find((i) => i.status === 'pending');
  assert.equal(pending.lineTotalKopecks, null);
});

test('каждое демо-состояние собирается без ошибок', () => {
  for (const s of DEMO_STATES) {
    const o = projectOrder(order, s);
    assert.equal(o.items.length, 10);
    assert.equal(o.invoice.available, s.payment !== 'not_issued');
  }
});
