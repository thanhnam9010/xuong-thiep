// API đếm lượt:
//   GET  /api/stats        -> {"v": tổng lượt truy cập, "d": tổng lượt tải}
//   POST /api/hit?k=v|d    -> cộng 1 rồi trả về như trên
import { createServer } from 'node:http';

const KIND = { '/api/hit?k=v': 'visit', '/api/hit?k=d': 'download' };
const HIT = `INSERT INTO luot (ngay, loai, so)
  VALUES ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, $1, 1)
  ON CONFLICT (ngay, loai) DO UPDATE SET so = luot.so + 1`;
const TOTAL = `SELECT COALESCE(SUM(so) FILTER (WHERE loai = 'visit'), 0) AS v,
  COALESCE(SUM(so) FILTER (WHERE loai = 'download'), 0) AS d FROM luot`;

export function createApp(db, origins) {
  const stats = async () => {
    const { v, d } = (await db.query(TOTAL)).rows[0];
    return { v: Number(v), d: Number(d) };
  };
  return createServer(async (req, res) => {
    const origin = req.headers.origin, allowed = origins.includes(origin);
    const reply = (code, body) => {
      res.writeHead(code, { 'Content-Type': 'application/json', Vary: 'Origin', ...(allowed && { 'Access-Control-Allow-Origin': origin }) });
      res.end(JSON.stringify(body));
    };
    req.resume(); // bỏ qua phần thân nếu có
    try {
      if (req.method === 'GET' && req.url === '/api/stats') return reply(200, await stats());
      if (req.method === 'POST' && Object.hasOwn(KIND, req.url)) {
        if (!allowed) return reply(403, { error: 'origin' });
        await db.query(HIT, [KIND[req.url]]);
        return reply(200, await stats());
      }
      reply(404, { error: 'not found' });
    } catch (e) {
      console.error(e.message);
      if (!res.headersSent) reply(503, { error: 'unavailable' });
    }
  });
}
