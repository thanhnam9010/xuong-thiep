// Khởi động API. Kết nối PostgreSQL theo các biến PGHOST, PGDATABASE, PGUSER.
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { createApp } from './app.js';

const origins = (process.env.ORIGINS || 'https://thiep.congnghedt.com,https://thanhnam9010.github.io').split(',');
const port = Number(process.env.PORT || 4310);

const db = new pg.Pool({ max: 3, connectionTimeoutMillis: 5000, idleTimeoutMillis: 30000, statement_timeout: 5000 });
db.on('error', e => console.error('Mất kết nối PostgreSQL:', e.message));
await db.query(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));

const app = createApp(db, origins);
app.requestTimeout = 10000;
app.listen(port, '127.0.0.1', () => console.log(`thiep-api chạy ở 127.0.0.1:${port}`));
process.on('SIGTERM', () => app.close(() => db.end().then(() => process.exit(0))));
