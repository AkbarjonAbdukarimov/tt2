import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, seedFromJson } from './db.js';
import { createApiRouter } from './routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const CLIENT_DIST = path.resolve(__dirname, '../../client/dist');
const PORT = Number(process.env.PORT) || 3001;

const db = openDb(process.env.DB_FILE || path.join(DATA_DIR, 'app.db'));
seedFromJson(db, path.join(DATA_DIR, 'order.json'));

const app = express();
app.disable('x-powered-by');

app.use('/api', createApiRouter(db, { dataDir: DATA_DIR }));

// В продакшене тот же процесс раздаёт собранный фронтенд (один сервис на хостинге).
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST, { index: false, maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET') return next();
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`API ready on http://localhost:${PORT}`);
});
