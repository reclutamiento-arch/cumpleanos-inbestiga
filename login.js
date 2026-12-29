const { env, firmar, igual, cookie } = require('../lib/comun');

const intentos = new Map();

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  try {
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0];
    const ahora = Date.now();
    const previos = (intentos.get(ip) || []).filter((t) => ahora - t < 10 * 60000);
    if (previos.length >= 8) return res.status(429).json({ error: 'Demasiados intentos' });

    const dni = String((req.body && req.body.dni) || '').trim();
    const autorizados = env('EDITOR_DNIS').split(',').map((x) => x.trim());
    if (!/^\d{8}$/.test(dni) || !autorizados.some((a) => igual(a, dni))) {
      intentos.set(ip, [...previos, ahora]);
      return res.status(401).json({ error: 'DNI no autorizado' });
    }
    const vence = String(ahora + 8 * 3600000);
    res.setHeader('Set-Cookie', cookie(vence + '.' + firmar(vence), 8 * 3600));
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Error del servidor' });
  }
};
