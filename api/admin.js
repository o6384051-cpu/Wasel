import { createHmac, timingSafeEqual } from 'node:crypto';
import { getDb, json, methodNotAllowed, clean } from './_db.js';

const COOKIE = 'wasl_admin_session';
const MAX_AGE = 60 * 60 * 8;

function signature(value) {
  return createHmac('sha256', process.env.WASL_ADMIN_SESSION_SECRET).update(value).digest('hex');
}
function validSession(req) {
  const secret = process.env.WASL_ADMIN_SESSION_SECRET;
  if (!secret) return false;
  const raw = (req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith(COOKIE + '='));
  if (!raw) return false;
  const token = decodeURIComponent(raw.slice(COOKIE.length + 1));
  const [expires, supplied] = token.split('.');
  if (!expires || !supplied || !/^\d+$/.test(expires) || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  const expected = signature(expires);
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
function setCookie(res, value, maxAge) {
  res.setHeader('Set-Cookie', `${COOKIE}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/api/admin; Max-Age=${maxAge}`);
}
function unauthorized(res) {
  return json(res, 401, { error: 'Authentication required' });
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const body = req.body || {};
    const action = clean(body.action, 40);
    if (action === 'login') {
      const password = process.env.WASL_ADMIN_PASSWORD;
      const secret = process.env.WASL_ADMIN_SESSION_SECRET;
      if (!password || !secret) return json(res, 503, { error: 'Admin login is not configured. Set WASL_ADMIN_PASSWORD and WASL_ADMIN_SESSION_SECRET in Vercel.' });
      const supplied = typeof body.password === 'string' ? body.password : '';
      const a = Buffer.from(supplied);
      const b = Buffer.from(password);
      if (a.length !== b.length || !timingSafeEqual(a, b)) return json(res, 401, { error: 'Incorrect password' });
      const expires = String(Math.floor(Date.now() / 1000) + MAX_AGE);
      setCookie(res, encodeURIComponent(expires + '.' + signature(expires)), MAX_AGE);
      return json(res, 200, { ok: true });
    }
    if (action === 'logout') {
      setCookie(res, '', 0);
      return json(res, 200, { ok: true });
    }
    if (!validSession(req)) return unauthorized(res);
    try {
      const sql = getDb();
      const id = Number(body.id);
      if (!Number.isSafeInteger(id) || id < 1) return json(res, 400, { error: 'Invalid item id' });
      if (action === 'approve-group' || action === 'reject-group') {
        const status = action === 'approve-group' ? 'approved' : 'rejected';
        const rows = await sql`UPDATE groups SET status = ${status}, updated_at = NOW() WHERE id = ${id} AND status = 'pending' RETURNING id, status`;
        if (!rows.length) return json(res, 404, { error: 'Pending group not found' });
        return json(res, 200, { item: rows[0] });
      }
      if (action === 'review-report' || action === 'dismiss-report') {
        const status = action === 'review-report' ? 'reviewed' : 'dismissed';
        const rows = await sql`UPDATE group_reports SET status = ${status} WHERE id = ${id} AND status = 'pending' RETURNING id, status`;
        if (!rows.length) return json(res, 404, { error: 'Pending report not found' });
        return json(res, 200, { item: rows[0] });
      }
      return json(res, 400, { error: 'Unknown action' });
    } catch (error) {
      return json(res, error.statusCode || 500, { error: 'Admin action failed' });
    }
  }
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET','POST']);
  if (!validSession(req)) return unauthorized(res);
  try {
    const sql = getDb();
    const [groups, reports] = await Promise.all([
      sql`SELECT id, name, description, category, country, city, language, rules, invite_url, created_at FROM groups WHERE status = 'pending' ORDER BY created_at ASC LIMIT 200`,
      sql`SELECT r.id, r.group_id, r.reason, r.details, r.created_at, g.name AS group_name FROM group_reports r LEFT JOIN groups g ON g.id = r.group_id WHERE r.status = 'pending' ORDER BY r.created_at ASC LIMIT 200`
    ]);
    return json(res, 200, { groups, reports });
  } catch (error) {
    return json(res, error.statusCode || 500, { error: 'Unable to load admin queue' });
  }
}
