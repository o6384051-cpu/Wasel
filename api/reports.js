import { getDb, json, methodNotAllowed, clean } from './_db.js';

const reasons = new Set(['broken_link','scam_spam','prohibited_content','misleading_information']);

export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  try {
    const body = req.body || {};
    const groupId = Number(body.groupId);
    const reason = clean(body.reason, 40);
    const details = clean(body.details, 1000);
    if (!Number.isSafeInteger(groupId) || groupId < 1 || !reasons.has(reason)) {
      return json(res, 400, { error: 'A valid group and report reason are required.' });
    }
    const sql = getDb();
    const rows = await sql`INSERT INTO group_reports (group_id, reason, details) SELECT id, ${reason}, ${details} FROM groups WHERE id = ${groupId} RETURNING id, created_at`;
    if (!rows.length) return json(res, 404, { error: 'Group not found' });
    return json(res, 201, { report: rows[0], message: 'Report received' });
  } catch (error) {
    return json(res, error.statusCode || 500, { error: error.statusCode === 503 ? error.message : 'Unable to submit report' });
  }
}
