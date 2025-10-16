import Database from 'better-sqlite3';

const db = new Database('data.db');

// Crear tablas si no existen
// Productos
// id, nombre, departamento, centro_coste, extra_fields (JSON), created_at
// Suscripciones
// id, producto_id, nombre_servicio, tipo, estado, fecha_inicio, fecha_vencimiento, coste, created_at
db.pragma('foreign_keys = ON')

db.exec(`
CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  departamento TEXT,
  centro_coste TEXT,
  extra_fields TEXT DEFAULT '{}',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS suscripciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  producto_id INTEGER NOT NULL,
  nombre_servicio TEXT NOT NULL,
  tipo TEXT,
  estado TEXT CHECK(estado IN ('activa','cancelada','vencida','permanente')) NOT NULL,
  fecha_inicio TEXT,
  fecha_vencimiento TEXT,
  coste REAL DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_suscripciones_producto ON suscripciones(producto_id);
`);

export default db;