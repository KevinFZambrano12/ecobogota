import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { Kafka } from 'kafkajs';

const app = express();
const PORT = process.env.PORT || 8080;
const JWT_SECRET = process.env.JWT_SECRET || 'ecobogota_secret_2026';

const AUTH_URL      = process.env.AUTH_SERVICE_URL     || 'http://auth-service:3001';
const REPORT_URL    = process.env.REPORT_SERVICE_URL   || 'http://report-service:3002';
const ANALYTICS_URL = process.env.ANALYTICS_SERVICE_URL|| 'http://analytics-service:3004';

// Kafka
const kafka = new Kafka({
  clientId: 'api-gateway',
  brokers: (process.env.KAFKA_BROKERS || 'kafka:29092').split(','),
  retry: { retries: 3 },
});
const producer = kafka.producer();

// ─── Middleware ────────────────────────────────────────────────────────
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET','POST','PATCH','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
}));
app.options('*', cors());
app.use(express.json());

app.use((req, _res, next) => {
  console.log(`[Gateway] ${req.method} ${req.path}`);
  next();
});

// ─── Helper: forward request ──────────────────────────────────────────
async function forward(
  targetUrl: string,
  req: express.Request,
  res: express.Response
) {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (req.headers.authorization) {
      headers['Authorization'] = req.headers.authorization;
    }

    const hasBody = ['POST','PATCH','PUT'].includes(req.method) && req.body;

    const response = await fetch(targetUrl, {
      method: req.method,
      headers,
      body: hasBody ? JSON.stringify(req.body) : undefined,
      signal: AbortSignal.timeout(8000),
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      return res.status(response.status).json(data);
    } else {
      const text = await response.text();
      return res.status(response.status).send(text);
    }
  } catch (err) {
    console.error(`[Gateway] Error forwarding to ${targetUrl}:`, err);
    return res.status(503).json({ error: 'Servicio no disponible', target: targetUrl });
  }
}

// ─── Health ───────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ service: 'API Gateway', status: 'online', latency: 8 });
});

// ─── Status de todos los servicios ────────────────────────────────────
app.get('/api/status', async (_req, res) => {
  const services = [
    { name: 'API Gateway',       url: `http://localhost:${PORT}/health` },
    { name: 'Auth Service',      url: `${AUTH_URL}/health` },
    { name: 'Report Service',    url: `${REPORT_URL}/health` },
    { name: 'Analytics Service', url: `${ANALYTICS_URL}/health` },
  ];

  const results = await Promise.allSettled(
    services.map(async (s) => {
      const start = Date.now();
      try {
        const r = await fetch(s.url, { signal: AbortSignal.timeout(2000) });
        const data = await r.json() as Record<string, unknown>;
        return { ...data, name: s.name, status: 'online', latency: Date.now() - start };
      } catch {
        return { name: s.name, status: 'offline', latency: 0 };
      }
    })
  );

  res.json(results.map((r) => (r.status === 'fulfilled' ? r.value : { status: 'offline' })));
});

// ─── Auth routes (sin JWT) ────────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  forward(`${AUTH_URL}/login`, req, res);
});

app.post('/api/auth/register', (req, res) => {
  forward(`${AUTH_URL}/register`, req, res);
});

app.get('/api/auth/verify', (req, res) => {
  forward(`${AUTH_URL}/verify`, req, res);
});

// ─── Auth middleware JWT ───────────────────────────────────────────────
function authRequired(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

// ─── Reportes routes ──────────────────────────────────────────────────
app.get('/api/reportes', authRequired, (req, res) => {
  const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  forward(`${REPORT_URL}/reportes${q}`, req, res);
});

app.post('/api/reportes', authRequired, (req, res) => {
  forward(`${REPORT_URL}/reportes`, req, res);
});

app.patch('/api/reportes/:id', authRequired, (req, res) => {
  forward(`${REPORT_URL}/reportes/${req.params.id}`, req, res);
});

app.delete('/api/reportes/:id', authRequired, (req, res) => {
  forward(`${REPORT_URL}/reportes/${req.params.id}`, req, res);
});

// ─── Analytics routes ─────────────────────────────────────────────────
app.get('/api/analytics/stats', authRequired, (req, res) => {
  forward(`${ANALYTICS_URL}/stats`, req, res);
});

// ─── Start ────────────────────────────────────────────────────────────
async function start() {
  try {
    await producer.connect();
    console.log('[Gateway] Kafka conectado');
  } catch {
    console.warn('[Gateway] Kafka no disponible, continuando...');
  }

  app.listen(PORT, () => {
    console.log(`[API Gateway] Puerto ${PORT} — Auth:${AUTH_URL} Reports:${REPORT_URL}`);
  });
}

start();
