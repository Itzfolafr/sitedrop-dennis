async function getPasscode(env) {
  try {
    var row = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind('passcode').first();
    if (row && row.value) return row.value;
  } catch (e) {}
  return env.ADMIN_PASSCODE || '';
}

function json(data, status) { return new Response(JSON.stringify(data), { status: status || 200, headers: { 'Content-Type': 'application/json' } }); }
async function notify(env, kind, data) {
  var key = env.RESEND_API_KEY, from = env.RESEND_FROM;
  if (!key || !from) return;
  var to = env.ADMIN_EMAIL || from;
  var subject = kind === 'contact'
    ? 'New contact from ' + data.name
    : 'New booking request from ' + data.name;
  var text = kind === 'contact'
    ? 'From: ' + data.name + ' <' + data.email + '>\n\n' + data.message
    : 'Booking from: ' + data.name + ' <' + data.email + '>\nPreferred date: ' + data.date + '\nNotes: ' + (data.notes || '—');
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: from, to: to, subject: subject, text: text })
  });
}
export { json, notify, getPasscode };