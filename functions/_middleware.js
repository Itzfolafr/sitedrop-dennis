async function ensureTables(env) {
  if (!env.DB || globalThis.__sdSchema) return;
  globalThis.__sdSchema = true;
  const sql =
    'CREATE TABLE IF NOT EXISTS content (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL);' +
    'CREATE TABLE IF NOT EXISTS contacts (id TEXT PRIMARY KEY, name TEXT, email TEXT, message TEXT, created_at TEXT NOT NULL);' +
    'CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, name TEXT, email TEXT, date TEXT, notes TEXT, created_at TEXT NOT NULL);' +
    'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);';
  await env.DB.exec(sql);
}
export async function onRequest(context) {
  await ensureTables(context.env);
  return context.next();
}