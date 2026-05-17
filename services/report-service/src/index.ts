import express from 'express';
import { Kafka } from 'kafkajs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = process.env.PORT || 3002;
const JWT_SECRET = process.env.JWT_SECRET || 'ecobogota_secret_2026';

app.use(express.json());

// ─── Kafka ────────────────────────────────────────────────────────────
const kafka = new Kafka({
  clientId: 'report-service',
  brokers: (process.env.KAFKA_BROKERS || 'kafka:29092').split(','),
  retry: { retries: 5 },
});
const producer = kafka.producer();

// ─── Types ────────────────────────────────────────────────────────────
type Urgencia = 'Baja' | 'Media' | 'Alta' | 'Crítica';
type Estado = 'Pendiente' | 'En proceso' | 'Resuelto';
type TipoResiduo = 'Orgánicos' | 'Escombros' | 'Peligrosos' | 'Voluminosos' | 'Mixtos' | 'Electrónicos';

interface Reporte {
  id: string;
  titulo: string;
  descripcion: string;
  localidad: string;
  direccion: string;
  tipo: TipoResiduo;
  urgencia: Urgencia;
  estado: Estado;
  ciudadanoId: string;
  ciudadanoNombre: string;
  fecha: string;
  updatedAt: string;
}

// ─── In-memory store con datos mock ──────────────────────────────────
const reportes: Map<string, Reporte> = new Map();

const mockData: Reporte[] = [
  { id: '#2847', titulo: 'Acumulación de basura parque infantil', descripcion: 'Gran acumulación de residuos mezclados cerca del parque Timiza, afectando el acceso de los niños.', localidad: 'Kennedy', direccion: 'Cra 78 # 42-15', tipo: 'Mixtos', urgencia: 'Alta', estado: 'Pendiente', ciudadanoId: 'usr-001', ciudadanoNombre: 'Juan Pérez', fecha: '2026-05-14', updatedAt: '2026-05-14T10:30:00Z' },
  { id: '#2846', titulo: 'Escombros en vía pública', descripcion: 'Material de construcción abandonado obstaculizando el andén, peligro para peatones.', localidad: 'Bosa', direccion: 'Calle 59 Sur # 80-40', tipo: 'Escombros', urgencia: 'Media', estado: 'En proceso', ciudadanoId: 'usr-001', ciudadanoNombre: 'Juan Pérez', fecha: '2026-05-14', updatedAt: '2026-05-14T09:15:00Z' },
  { id: '#2845', titulo: 'Residuos electrónicos abandonados', descripcion: 'Televisores y computadores antiguos acumulados en esquina, riesgo ambiental por materiales tóxicos.', localidad: 'Suba', direccion: 'Av. Boyacá # 130-60', tipo: 'Electrónicos', urgencia: 'Crítica', estado: 'Pendiente', ciudadanoId: 'usr-001', ciudadanoNombre: 'Juan Pérez', fecha: '2026-05-13', updatedAt: '2026-05-13T16:45:00Z' },
  { id: '#2844', titulo: 'Basura en canal de agua', descripcion: 'Canal contaminado con residuos peligrosos, riesgo de inundación y proliferación de vectores.', localidad: 'Engativá', direccion: 'Canal Cortijo sector 3', tipo: 'Peligrosos', urgencia: 'Crítica', estado: 'En proceso', ciudadanoId: 'usr-001', ciudadanoNombre: 'Juan Pérez', fecha: '2026-05-13', updatedAt: '2026-05-13T14:20:00Z' },
  { id: '#2843', titulo: 'Muebles en andén', descripcion: 'Sofás y sillas abandonados en el andén bloqueando el paso de personas con movilidad reducida.', localidad: 'Chapinero', direccion: 'Calle 63 # 13-40', tipo: 'Voluminosos', urgencia: 'Baja', estado: 'Resuelto', ciudadanoId: 'usr-001', ciudadanoNombre: 'Juan Pérez', fecha: '2026-05-12', updatedAt: '2026-05-13T08:00:00Z' },
  { id: '#2842', titulo: 'Residuos orgánicos mercado', descripcion: 'Desechos orgánicos del mercado generando malos olores y atrayendo plagas en el sector.', localidad: 'Usaquén', direccion: 'Mercado local Usaquén', tipo: 'Orgánicos', urgencia: 'Media', estado: 'Resuelto', ciudadanoId: 'usr-001', ciudadanoNombre: 'Juan Pérez', fecha: '2026-05-12', updatedAt: '2026-05-12T20:00:00Z' },
];
mockData.forEach((r) => reportes.set(r.id, r));

let idCounter = 2848;

// ─── Auth middleware ───────────────────────────────────────────────────
function getUser(req: express.Request) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return null;
    return jwt.verify(token, JWT_SECRET) as { sub: string; name: string; role: string };
  } catch { return null; }
}

// ─── Health ───────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ service: 'Report Service', status: 'online', latency: Math.floor(Math.random() * 8) + 12, totalReportes: reportes.size });
});

// ─── GET /reportes ────────────────────────────────────────────────────
app.get('/reportes', (req, res) => {
  let list = Array.from(reportes.values()).sort((a, b) => b.id.localeCompare(a.id));

  const { estado, localidad, urgencia, q } = req.query as Record<string, string>;
  if (estado && estado !== 'Todos') list = list.filter((r) => r.estado === estado);
  if (localidad && localidad !== 'Todas') list = list.filter((r) => r.localidad === localidad);
  if (urgencia && urgencia !== 'Todas') list = list.filter((r) => r.urgencia === urgencia);
  if (q) list = list.filter((r) => r.titulo.toLowerCase().includes(q.toLowerCase()) || r.localidad.toLowerCase().includes(q.toLowerCase()));

  res.json({ total: list.length, data: list });
});

// ─── GET /reportes/:id ────────────────────────────────────────────────
app.get('/reportes/:id', (req, res) => {
  const r = reportes.get(req.params.id);
  if (!r) return res.status(404).json({ error: 'Reporte no encontrado' });
  return res.json(r);
});

// ─── POST /reportes ───────────────────────────────────────────────────
app.post('/reportes', async (req, res) => {
  const user = getUser(req);
  const { titulo, descripcion, localidad, direccion, tipo, urgencia } = req.body;

  if (!titulo || !localidad || !tipo || !urgencia) {
    return res.status(400).json({ error: 'Campos requeridos: titulo, localidad, tipo, urgencia' });
  }

  const reporte: Reporte = {
    id: `#${idCounter++}`,
    titulo,
    descripcion: descripcion || '',
    localidad,
    direccion: direccion || '',
    tipo,
    urgencia,
    estado: 'Pendiente',
    ciudadanoId: user?.sub || 'anon',
    ciudadanoNombre: user?.name || 'Ciudadano',
    fecha: new Date().toISOString().split('T')[0],
    updatedAt: new Date().toISOString(),
  };

  reportes.set(reporte.id, reporte);

  // Publicar evento Kafka
  try {
    await producer.send({
      topic: 'reportes.creados',
      messages: [{ key: reporte.id, value: JSON.stringify(reporte) }],
    });
    // Si urgencia crítica o alta → alerta
    if (urgencia === 'Crítica' || urgencia === 'Alta') {
      await producer.send({
        topic: 'alertas.generadas',
        messages: [{ key: reporte.id, value: JSON.stringify({ ...reporte, type: 'ALERTA_URGENCIA' }) }],
      });
    }
  } catch { console.warn('[Report] Kafka send failed'); }

  return res.status(201).json(reporte);
});

// ─── PATCH /reportes/:id ──────────────────────────────────────────────
app.patch('/reportes/:id', async (req, res) => {
  const r = reportes.get(req.params.id);
  if (!r) return res.status(404).json({ error: 'Reporte no encontrado' });

  const updated = { ...r, ...req.body, id: r.id, updatedAt: new Date().toISOString() };
  reportes.set(r.id, updated);

  try {
    await producer.send({
      topic: 'reportes.actualizados',
      messages: [{ key: r.id, value: JSON.stringify(updated) }],
    });
  } catch { /* ok */ }

  return res.json(updated);
});

// ─── DELETE /reportes/:id ─────────────────────────────────────────────
app.delete('/reportes/:id', (req, res) => {
  const exists = reportes.has(req.params.id);
  if (!exists) return res.status(404).json({ error: 'Reporte no encontrado' });
  reportes.delete(req.params.id);
  return res.json({ message: 'Reporte eliminado' });
});

// ─── GET /reportes/localidad/stats ────────────────────────────────────
app.get('/localidad-stats', (_req, res) => {
  const stats: Record<string, number> = {};
  reportes.forEach((r) => { stats[r.localidad] = (stats[r.localidad] || 0) + 1; });
  res.json(stats);
});

// ─── Start ────────────────────────────────────────────────────────────
async function start() {
  try { await producer.connect(); } catch { console.warn('[Report] Kafka no disponible'); }
  app.listen(PORT, () => console.log(`[Report Service] Puerto ${PORT}`));
}
start();
