import express from 'express';
import { Kafka } from 'kafkajs';

const app = express();
const PORT = process.env.PORT || 3004;
app.use(express.json());

const kafka = new Kafka({
  clientId: 'analytics-service',
  brokers: (process.env.KAFKA_BROKERS || 'kafka:29092').split(','),
  retry: { retries: 5 },
});
const consumer = kafka.consumer({ groupId: 'analytics-group' });

interface ReporteEvent {
  id: string; localidad: string; tipo: string; urgencia: string; estado: string; fecha: string;
}

const eventos: ReporteEvent[] = [];

// Datos mock iniciales para dashboard
const mockEventos: ReporteEvent[] = [
  { id: '#2847', localidad: 'Kennedy',   tipo: 'Mixtos',       urgencia: 'Alta',    estado: 'Pendiente',   fecha: '2026-05-14' },
  { id: '#2846', localidad: 'Bosa',      tipo: 'Escombros',    urgencia: 'Media',   estado: 'En proceso',  fecha: '2026-05-14' },
  { id: '#2845', localidad: 'Suba',      tipo: 'Electrónicos', urgencia: 'Crítica', estado: 'Pendiente',   fecha: '2026-05-13' },
  { id: '#2844', localidad: 'Engativá',  tipo: 'Peligrosos',   urgencia: 'Crítica', estado: 'En proceso',  fecha: '2026-05-13' },
  { id: '#2843', localidad: 'Chapinero', tipo: 'Voluminosos',  urgencia: 'Baja',    estado: 'Resuelto',    fecha: '2026-05-12' },
  { id: '#2842', localidad: 'Usaquén',   tipo: 'Orgánicos',    urgencia: 'Media',   estado: 'Resuelto',    fecha: '2026-05-12' },
  { id: '#2841', localidad: 'Kennedy',   tipo: 'Mixtos',       urgencia: 'Alta',    estado: 'Resuelto',    fecha: '2026-05-11' },
];
eventos.push(...mockEventos);

app.get('/health', (_req, res) =>
  res.json({ service: 'Analytics Service', status: 'online', latency: Math.floor(Math.random() * 6) + 13 })
);

app.get('/stats', (_req, res) => {
  const total = eventos.length;
  const resueltos = eventos.filter((e) => e.estado === 'Resuelto').length;
  const activos  = eventos.filter((e) => e.estado !== 'Resuelto').length;
  const tasaResolucion = total > 0 ? Math.round((resueltos / total) * 100) : 0;

  // Conteo por tipo
  const porTipo: Record<string, number> = {};
  eventos.forEach((e) => { porTipo[e.tipo] = (porTipo[e.tipo] || 0) + 1; });

  // Conteo por localidad
  const porLocalidad: Record<string, number> = {};
  eventos.forEach((e) => { porLocalidad[e.localidad] = (porLocalidad[e.localidad] || 0) + 1; });

  // Timeline (últimos 7 días)
  const timeline: { fecha: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const fecha = d.toISOString().split('T')[0];
    const count = eventos.filter((e) => e.fecha === fecha).length;
    timeline.push({ fecha, count });
  }

  res.json({
    total, resueltos, activos,
    tasaResolucion,
    tiempoPromedio: 2.3,
    localidadesActivas: Object.keys(porLocalidad).length,
    porTipo,
    porLocalidad,
    timeline,
    kpis: {
      totalReportes: { valor: total, cambio: '+12%', tipo: 'up' },
      tasaResolucion: { valor: `${tasaResolucion}%`, cambio: '+5%', tipo: 'up' },
      tiposDistintos: { valor: Object.keys(porTipo).length, cambio: '—', tipo: 'neutral' },
      localidadesActivas: { valor: Object.keys(porLocalidad).length, cambio: '+2', tipo: 'up' },
    },
  });
});

async function start() {
  try {
    await consumer.connect();
    await consumer.subscribe({ topics: ['reportes.creados', 'reportes.actualizados'], fromBeginning: false });
    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        const data = JSON.parse(message.value?.toString() || '{}') as ReporteEvent;
        if (topic === 'reportes.creados') {
          eventos.push(data);
        } else if (topic === 'reportes.actualizados') {
          const idx = eventos.findIndex((e) => e.id === data.id);
          if (idx >= 0) eventos[idx] = { ...eventos[idx], ...data };
        }
      },
    });
  } catch { console.warn('[Analytics] Kafka no disponible'); }

  app.listen(PORT, () => console.log(`[Analytics Service] Puerto ${PORT}`));
}
start();
