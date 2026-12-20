import { Router } from 'express';
import path from 'node:path';
import { findOrder } from './db.js';
import { DEMO_STATES, DEFAULT_STATE, projectOrder } from './statuses.js';

function resolveState(id) {
  return DEMO_STATES.find((s) => s.id === id) ?? DEFAULT_STATE;
}

export function createApiRouter(db, { dataDir }) {
  const api = Router();

  api.get('/health', (_req, res) => res.json({ ok: true }));

  api.get('/demo-states', (_req, res) => {
    res.json(DEMO_STATES.map(({ id, label, isDefault }) => ({ id, label, isDefault: !!isDefault })));
  });

  api.get('/orders/:number', (req, res) => {
    const order = findOrder(db, req.params.number);
    if (!order) return res.status(404).json({ error: 'Заявка не найдена' });
    res.json(projectOrder(order, resolveState(req.query.state)));
  });

  api.get('/orders/:number/invoice', (req, res) => {
    const order = findOrder(db, req.params.number);
    if (!order || !order.invoice.filename) return res.status(404).json({ error: 'Счёт не найден' });

    const filePath = path.join(dataDir, path.basename(order.invoice.filename));
    res.download(filePath, `Счёт ${order.invoice.number}.pdf`, (err) => {
      if (err && !res.headersSent) res.status(500).json({ error: 'Не удалось отдать файл' });
    });
  });

  api.use((_req, res) => res.status(404).json({ error: 'Not found' }));

  return api;
}
