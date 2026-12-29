const crypto = require('crypto');

function env(nombre) {
  const v = (process.env[nombre] || '').trim();
  if (!v) throw new Error('Falta la variable ' + nombre + ' en Vercel');
  return v;
}

const firmar = (t) => crypto.createHmac('sha256', env('SESSION_SECRET')).update(t).digest('hex');

function igual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function cookie(valor, segundos) {
  return `sesion=${valor}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${segundos}`;
}

function sesionValida(req) {
  const m = /(?:^|;\s*)sesion=(\d+)\.([a-f0-9]+)/.exec(req.headers.cookie || '');
  return !!m && Number(m[1]) > Date.now() && igual(m[2], firmar(m[1]));
}

async function supabase(ruta, opciones = {}) {
  const clave = env('SUPABASE_SERVICE_ROLE_KEY');
  const headers = { apikey: clave, 'Content-Type': 'application/json', ...opciones.headers };
  // Solo las claves antiguas (JWT) se envían también como Bearer.
  if (clave.startsWith('eyJ')) headers.Authorization = 'Bearer ' + clave;
  const url = env('SUPABASE_URL').replace(/\/+$/, '') + '/rest/v1/' + ruta;
  const r = await fetch(url, { ...opciones, headers });
  if (!r.ok) throw new Error('Supabase respondió ' + r.status + ': ' + (await r.text()));
  return r;
}

module.exports = { env, firmar, igual, cookie, sesionValida, supabase };
