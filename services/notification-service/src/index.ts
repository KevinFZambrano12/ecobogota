import express from 'express';
import { Kafka } from 'kafkajs';

const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());

const kafka = new Kafka({
  clientId: 'notification-service',
  brokers: (process.env.KAFKA_BROKERS || 'kafka:29092').split(','),
  retry: { retries: 5 },
});

const consumer = kafka.consumer({ groupId: 'notification-group' });

interface Notificacion {
  id: string;
  tipo: string;
  mensaje: string;
  reporteId?: string;
  localidad?: string;
  urgencia?: string;
  timestamp: string;
  leida: boolean;
}

const notificaciones: Notificacion[] = [];

app.get('/health', (_req, res) =>
  res.json({ service: 'Notification Service', status: 'online', latency: 9, total: notificaciones.length })
);

app.get('/notificaciones', (_req, res) => res.json(notificaciones.slice(-50).reverse()));

async function start() {
  try {
    await consumer.connect();
    await consumer.subscribe({ topics: ['reportes.creados', 'reportes.actualizados', 'alertas.generadas', 'notificaciones'], fromBeginning: false });

    await consumer.run({
      eachMessage: async ({ topic, message }) => {
        const data = JSON.parse(message.value?.toString() || '{}') as Record<string, string>;
        let notif: Notificacion;

        if (topic === 'reportes.creados') {
          notif = { id: `notif-${Date.now()}`, tipo: 'REPORTE_CREADO', mensaje: `Nuevo reporte: ${data.titulo} en ${data.localidad}`, reporteId: data.id, localidad: data.localidad, urgencia: data.urgencia, timestamp: new Date().toISOString(), leida: false };
        } else if (topic === 'reportes.actualizados') {
          notif = { id: `notif-${Date.now()}`, tipo: 'REPORTE_ACTUALIZADO', mensaje: `Reporte ${data.id} actualizado → ${data.estado}`, reporteId: data.id, timestamp: new Date().toISOString(), leida: false };
        } else if (topic === 'alertas.generadas') {
          notif = { id: `notif-${Date.now()}`, tipo: 'ALERTA_CRITICA', mensaje: `¡ALERTA! Reporte ${data.urgencia} en ${data.localidad}: ${data.titulo}`, reporteId: data.id, localidad: data.localidad, urgencia: data.urgencia, timestamp: new Date().toISOString(), leida: false };
        } else {
          notif = { id: `notif-${Date.now()}`, tipo: data.type || 'INFO', mensaje: data.mensaje || JSON.stringify(data), timestamp: new Date().toISOString(), leida: false };
        }

        notificaciones.push(notif);
        console.log(`[Notification] ${notif.tipo}: ${notif.mensaje}`);
      },
    });
  } catch (e) {
    console.warn('[Notification] Kafka no disponible:', e);
  }

  app.listen(PORT, () => console.log(`[Notification Service] Puerto ${PORT}`));
}

start();
