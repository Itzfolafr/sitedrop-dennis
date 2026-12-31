import { json, notify } from '../_utils.js';
async function bodyMap(request) {
  var fd = await request.formData(), out = {};
  for (var pair of fd.entries()) out[pair[0]] = ('' + pair[1]).trim();
  return out;
}
export async function onRequestPost(context) {
  var data = await bodyMap(context.request);
  if (data.website) return json({ ok: true }); // honeypot — silent drop
  if (!data.name || !data.message) return json({ ok: false, error: 'Name and a message are required.' }, 400);
  var id = crypto.randomUUID(), at = new Date().toISOString();
  await context.env.DB.prepare('INSERT INTO contacts (id,name,email,message,created_at) VALUES (?,?,?,?,?)').bind(id, data.name, data.email || '', data.message, at).run();
  try { await notify(context.env, 'contact', data); } catch (e) { /* email is best-effort */ }
  return json({ ok: true, message: 'Thanks! We will be in touch soon.' }, 201);
}