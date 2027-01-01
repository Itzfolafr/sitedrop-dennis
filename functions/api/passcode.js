import { json, getPasscode } from '../_utils.js';
export async function onRequestPost(context) {
  var env = context.env;
  var body = await context.request.json().catch(function () { return {}; });
  var current = String(body.current || '').trim();
  var next = String(body.next || '').trim();
  var active = await getPasscode(env);
  if (!active || current !== active) return json({ ok: false, error: 'Current passcode is wrong.' }, 401);
  if (next.length < 8 || next.length > 128) return json({ ok: false, error: 'New passcode must be 8–128 characters.' }, 400);
  await env.DB.prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind('passcode', next).run();
  return json({ ok: true });
}