import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';

const OK = 'https://ok.example';
async function run(db, fn) {
  const app = createApp(db, [OK]);
  await new Promise(r => app.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${app.address().port}`;
  try { await fn((path, method = 'GET', origin) => fetch(base + path, { method, headers: origin ? { origin } : {} })); }
  finally { app.closeAllConnections(); app.close(); }
}
function memory() {
  const n = { visit: 0, download: 0 };
  return { n, query: async (sql, p) => p ? void n[p[0]]++ : { rows: [{ v: String(n.visit), d: String(n.download) }] } };
}

test('đếm đúng loại và trả về số', () => run(memory(), async call => {
  await call('/api/hit?k=v', 'POST', OK);
  const r = await call('/api/hit?k=d', 'POST', OK);
  assert.equal(r.headers.get('access-control-allow-origin'), OK);
  assert.deepEqual(await r.json(), { v: 1, d: 1 });
  assert.deepEqual(await (await call('/api/stats')).json(), { v: 1, d: 1 });
}));

test('chặn trang lạ, loại lạ, GET vào hit', () => {
  const db = memory();
  return run(db, async call => {
    assert.equal((await call('/api/hit?k=v', 'POST')).status, 403);
    const r = await call('/api/hit?k=v', 'POST', 'https://la.example');
    assert.equal(r.status, 403);
    assert.equal(r.headers.get('access-control-allow-origin'), null);
    assert.equal((await call('/api/hit?k=x', 'POST', OK)).status, 404);
    assert.equal((await call('/api/hit?k=v', 'GET', OK)).status, 404);
    assert.deepEqual(db.n, { visit: 0, download: 0 });
  });
});

test('database lỗi thì trả 503, không sập', () => run({ query: async () => { throw new Error('db down'); } }, async call => {
  assert.equal((await call('/api/stats')).status, 503);
  assert.equal((await call('/api/stats')).status, 503);
}));
