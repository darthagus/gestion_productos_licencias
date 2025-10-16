import express from 'express';
import cors from 'cors';
import db from './db.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
// Parsear JSON también cuando el Content-Type sea text/plain (algunos proxies/navegadores lo envían así)
app.use(express.json({ type: ['application/json', 'text/plain'] }));

// Utilidades
const PERMANENT_DATE = '2099-12-31';

function normalizeSubscription(sub) {
  const estado = sub.fecha_vencimiento === PERMANENT_DATE ? 'permanente' : sub.estado;
  return { ...sub, estado };
}

// Productos CRUD
app.get('/api/productos', (req, res) => {
  const productos = db.prepare('SELECT * FROM productos ORDER BY id DESC').all();
  // Adjuntar suscripciones
  const susStmt = db.prepare('SELECT * FROM suscripciones WHERE producto_id = ? ORDER BY id DESC');
  const result = productos.map(p => ({
    ...p,
    extra_fields: JSON.parse(p.extra_fields || '{}'),
    suscripciones: susStmt.all(p.id).map(s => normalizeSubscription(s))
  }));
  res.json(result);
});

app.post('/api/productos', (req, res) => {
  const { nombre, departamento, centro_coste, extra_fields } = req.body;
  if (!nombre) return res.status(400).json({ error: 'El campo nombre (Producto) es obligatorio' });
  const info = db.prepare(`INSERT INTO productos (nombre, departamento, centro_coste, extra_fields)
                           VALUES (?, ?, ?, ?)`)
                 .run(nombre, departamento || '', centro_coste || '', JSON.stringify(extra_fields || {}));
  const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ...producto, extra_fields: JSON.parse(producto.extra_fields || '{}'), suscripciones: [] });
});

app.put('/api/productos/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, departamento, centro_coste, extra_fields } = req.body;
  const existing = db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Producto no encontrado' });
  db.prepare(`UPDATE productos SET nombre = ?, departamento = ?, centro_coste = ?, extra_fields = ? WHERE id = ?`)
    .run(nombre ?? existing.nombre,
         departamento ?? existing.departamento,
         centro_coste ?? existing.centro_coste,
         JSON.stringify(extra_fields ?? JSON.parse(existing.extra_fields || '{}')),
         id);
  const updated = db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
  res.json({ ...updated, extra_fields: JSON.parse(updated.extra_fields || '{}') });
});

app.delete('/api/productos/:id', (req, res) => {
  const { id } = req.params;
  const info = db.prepare('DELETE FROM productos WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json({ ok: true });
});

// Suscripciones CRUD
app.post('/api/productos/:id/suscripciones', (req, res) => {
  const { id } = req.params;
  const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });

  const { nombre_servicio, tipo, estado, fecha_inicio, fecha_vencimiento, coste } = req.body;
  if (!nombre_servicio) return res.status(400).json({ error: 'Nombre del servicio es obligatorio' });

  const normalizedEstado = (fecha_vencimiento === PERMANENT_DATE) ? 'permanente' : (estado || 'activa');

  const info = db.prepare(`INSERT INTO suscripciones
    (producto_id, nombre_servicio, tipo, estado, fecha_inicio, fecha_vencimiento, coste)
    VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(id, nombre_servicio, tipo || '', normalizedEstado, fecha_inicio || null, fecha_vencimiento || null, coste ?? 0);

  const suscripcion = db.prepare('SELECT * FROM suscripciones WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(normalizeSubscription(suscripcion));
});

app.put('/api/suscripciones/:sid', (req, res) => {
  const { sid } = req.params;
  const existing = db.prepare('SELECT * FROM suscripciones WHERE id = ?').get(sid);
  if (!existing) return res.status(404).json({ error: 'Suscripción no encontrada' });
  const { nombre_servicio, tipo, estado, fecha_inicio, fecha_vencimiento, coste } = req.body;
  const normalizedEstado = (fecha_vencimiento === PERMANENT_DATE) ? 'permanente' : (estado ?? existing.estado);
  db.prepare(`UPDATE suscripciones SET nombre_servicio = ?, tipo = ?, estado = ?, fecha_inicio = ?, fecha_vencimiento = ?, coste = ? WHERE id = ?`)
    .run(
      nombre_servicio ?? existing.nombre_servicio,
      tipo ?? existing.tipo,
      normalizedEstado,
      fecha_inicio ?? existing.fecha_inicio,
      fecha_vencimiento ?? existing.fecha_vencimiento,
      coste ?? existing.coste,
      sid
    );
  const updated = db.prepare('SELECT * FROM suscripciones WHERE id = ?').get(sid);
  res.json(normalizeSubscription(updated));
});

app.delete('/api/suscripciones/:sid', (req, res) => {
  const { sid } = req.params;
  const info = db.prepare('DELETE FROM suscripciones WHERE id = ?').run(sid);
  if (info.changes === 0) return res.status(404).json({ error: 'Suscripción no encontrada' });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`API escuchando en puerto ${PORT}`);
});