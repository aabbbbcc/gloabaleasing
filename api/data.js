import { Redis } from '@upstash/redis';

// Vercel-in Upstash inteqrasiyası bu dəyişənlərdən birini avtomatik əlavə edir
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

const KEY_STATE = 'gl:state';
const imgKey = (k) => `gl:img:${k}`;
const KEY_RE = /^[a-z0-9_]{1,48}$/i;
const DATA_RE = /^data:(image\/(?:jpeg|png|webp|gif|svg\+xml));base64,([A-Za-z0-9+/=]+)$/;

// Redaktə parolu. Vercel-də EDIT_PASSWORD dəyişəni yaratsanız, o istifadə olunur
const PASSWORD = process.env.EDIT_PASSWORD || 'abc111';
const allowed = (p) => typeof p === 'string' && p === PASSWORD;

const parse = (v) => (typeof v === 'string' ? JSON.parse(v) : v);
const body = (req) => {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
};

export default async function handler(req, res) {
  if (!redis) return res.status(503).json({ error: 'redis_not_configured' });

  // GET /api/data            → saytın son saxlanmış vəziyyəti
  // GET /api/data?img=açar   → yüklənmiş şəkil
  if (req.method === 'GET') {
    const k = req.query.img;
    if (k) {
      if (!KEY_RE.test(String(k))) return res.status(400).end();
      const data = await redis.get(imgKey(k));
      const m = typeof data === 'string' && data.match(DATA_RE);
      if (!m) return res.status(404).end();
      res.setHeader('Content-Type', m[1]);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return res.status(200).send(Buffer.from(m[2], 'base64'));
    }
    res.setHeader('Cache-Control', 'no-store');
    const state = parse(await redis.get(KEY_STATE));
    return res.status(200).json({ state: state || null });
  }

  // POST /api/data  { type: 'auth' | 'img' | 'state', password, ... }
  if (req.method === 'POST') {
    const b = body(req);
    if (!allowed(b.password)) return res.status(401).json({ error: 'wrong_password' });
    if (b.type === 'auth') return res.status(200).json({ ok: true });

    if (b.type === 'img') {
      const k = String(b.k || ''), data = String(b.data || '');
      if (!KEY_RE.test(k) || !DATA_RE.test(data)) return res.status(400).json({ error: 'bad_image' });
      if (data.length > 3_500_000) return res.status(413).json({ error: 'image_too_large' });
      await redis.set(imgKey(k), data);
      return res.status(200).json({ url: `/api/data?img=${encodeURIComponent(k)}&v=${Date.now().toString(36)}` });
    }

    if (b.type === 'state') {
      const state = b.state;
      if (!state || typeof state !== 'object' || Array.isArray(state)) return res.status(400).json({ error: 'bad_state' });
      const text = JSON.stringify(state);
      if (text.length > 900_000) return res.status(413).json({ error: 'state_too_large' });
      if (/"data:image\//.test(text)) return res.status(400).json({ error: 'upload_images_first' });
      // Başqa birisi bu arada daha yeni versiya saxlayıbsa, üzərinə yazmırıq
      const cur = parse(await redis.get(KEY_STATE));
      if (cur && Number(cur.ts) > Number(b.baseTs || 0)) return res.status(409).json({ error: 'conflict', ts: cur.ts });
      await redis.set(KEY_STATE, text);
      return res.status(200).json({ ok: true, ts: state.ts });
    }

    return res.status(400).json({ error: 'unknown_type' });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'method_not_allowed' });
}
