import { getDb, json, methodNotAllowed, clean } from './_db.js';

const categories = new Set(['jobs','property','market','tech','education','sports','entertainment','travel','social']);
const validInvite = value => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.toLowerCase() === 'chat.whatsapp.com' && url.pathname.length > 1;
  } catch { return false; }
};

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const sql = getDb();
      const rows = await sql`SELECT id, name, description, category, country, city, language, rules, invite_url AS link, featured, verified, created_at AS added_at FROM groups WHERE status = 'approved' ORDER BY featured DESC, created_at DESC LIMIT 100`;
      return json(res, 200, { groups: rows });
    } catch (error) {
      return json(res, error.statusCode || 500, { error: error.statusCode === 503 ? error.message : 'Unable to load groups' });
    }
  }
  if (req.method !== 'POST') return methodNotAllowed(res, ['GET','POST']);
  try {
    const body = req.body || {};
    const item = {
      name: clean(body.name, 80), description: clean(body.description, 300),
      category: clean(body.category, 32), country: clean(body.country, 80),
      city: clean(body.city, 80), language: clean(body.language, 60),
      rules: clean(body.rules, 1200), invite: clean(body.link, 500)
    };
    if (!item.name || !item.description || !categories.has(item.category) || !item.country || !item.language || !validInvite(item.invite)) {
      return json(res, 400, { error: 'Please provide valid group details and a WhatsApp invite URL.' });
    }
    const sql = getDb();
    const [created] = await sql`INSERT INTO groups (name, description, category, country, city, language, rules, invite_url, status) VALUES (${item.name}, ${item.description}, ${item.category}, ${item.country}, ${item.city || null}, ${item.language}, ${item.rules}, ${item.invite}, 'pending') RETURNING id, status, created_at`;
    return json(res, 201, { submission: created, message: 'Submitted for review' });
  } catch (error) {
    return json(res, error.statusCode || 500, { error: error.statusCode === 503 ? error.message : 'Unable to submit group' });
  }
}
