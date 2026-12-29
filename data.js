const { sesionValida, supabase } = require('../lib/comun');

const texto = (v) => String(v == null ? '' : v).trim().slice(0, 150);

function limpiar(p) {
  const o = { id: Number(p.id), m: Number(p.m), d: Number(p.d) };
  for (const k of ['n', 'a', 'p', 'u', 's', 'g', 'c']) o[k] = texto(p[k]);
  const max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][o.m - 1];
  const ok = Number.isInteger(o.id) && o.n && Number.isInteger(o.d) && o.d >= 1 && o.d <= max;
  return ok ? o : null;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const filas = await (await supabase('app_state?id=eq.1&select=data')).json();
      if (!filas.length) throw new Error('La tabla app_state está vacía: ejecuta supabase.sql');
      return res.status(200).json(filas[0].data);
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
    if (!sesionValida(req)) return res.status(401).json({ error: 'Sesión vencida' });

    const lista = req.body && req.body.people;
    const people = Array.isArray(lista) ? lista.map((p) => p && limpiar(p)) : [];
    // Nunca se reemplaza la lista por una vacía o con registros dañados.
    if (!people.length || people.length > 2000 || people.includes(null)) {
      return res.status(400).json({ error: 'Datos no válidos' });
    }
    await supabase('app_state?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ id: 1, data: { people }, updated_at: new Date().toISOString() }),
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Error del servidor' });
  }
};
