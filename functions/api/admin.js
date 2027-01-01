import { json, getPasscode } from '../_utils.js';
export async function onRequestGet(context) {
  var env = context.env;
  var pass = await getPasscode(env);
  var ownerOk = pass && context.request.headers.get('x-admin-passcode') === pass;
  var sdOk = env.SD_INTERNAL_KEY && context.request.headers.get('x-sd-key') === env.SD_INTERNAL_KEY;
  if (!ownerOk && !sdOk) return json({ ok: false, error: 'Unauthorized.' }, 401);
  var contacts = (await env.DB.prepare('SELECT * FROM contacts ORDER BY created_at DESC LIMIT 100').all()).results;
  var bookings = (await env.DB.prepare('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 100').all()).results;
  var content = (await env.DB.prepare('SELECT key, value, updated_at FROM content ORDER BY key').all()).results;
  return json({ ok: true, contacts: contacts, bookings: bookings, content: content });
}