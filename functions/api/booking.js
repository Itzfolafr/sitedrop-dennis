import { json, notify } from '../_utils.js';
export async function onRequestPost(context) {
  var fd = await context.request.formData();
  var data = {};
  for (var pair of fd.entries()) data[pair[0]] = ('' + pair[1]).trim();
  if (data.website) return json({ ok: true }); // honeypot
  if (!data.name || !data.date) return json({ ok: false, error: 'Your name and a preferred date/time are required.' }, 400);
  var id = crypto.randomUUID(), at = new Date().toISOString();
  await context.env.DB.prepare('INSERT INTO bookings (id,name,email,date,notes,created_at) VALUES (?,?,?,?,?,?)').bind(id, data.name, data.email || '', data.date, data.notes || '', at).run();
  try { await notify(context.env, 'booking', data); } catch (e) { /* best-effort */ }
  return json({ ok: true, message: 'Booking request sent — we will confirm shortly.' }, 201);
}