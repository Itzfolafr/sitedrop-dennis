import { json, getPasscode } from '../_utils.js';
async function authed(request, env) {
  var pass = await getPasscode(env);
  return pass && request.headers.get('x-admin-passcode') === pass;
}
export async function onRequestGet(context) {
  var rows = (await context.env.DB.prepare('SELECT key, value FROM content').all()).results;
  var map = {};
  rows.forEach(function (r) { map[r.key] = r.value; });
  return json(map);
}
export async function onRequestPut(context) {
  if (!(await authed(context.request, context.env))) return json({ ok: false, error: 'Unauthorized.' }, 401);
  var body = await context.request.json();
  var key = String(body.key || '').trim(), value = String(body.value == null ? '' : body.value);
  if (!key) return json({ ok: false, error: 'key is required.' }, 400);
  var at = new Date().toISOString();
  await context.env.DB.prepare('INSERT INTO content (key,value,updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at').bind(key, value, at).run();
  return json({ ok: true, key: key, value: value, updatedAt: at });
}