import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Kafka } from 'kafkajs';

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'ecobogota_secret_2026';

app.use(express.json());

// ─── Kafka ────────────────────────────────────────────────────────────
const kafka = new Kafka({
  clientId: 'auth-service',
  brokers: (process.env.KAFKA_BROKERS || 'kafka:29092').split(','),
  retry: { retries: 5 },
});
const producer = kafka.producer();

// ─── In-memory user store (demo) ──────────────────────────────────────
interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'ciudadano' | 'autoridad' | 'empresa';
  localidad?: string;
  cedula?: string;
  initials: string;
  createdAt: string;
}

const users: Map<string, User> = new Map();

// Seed demo user
const seedUser: User = {
  id: 'usr-001',
  name: 'Juan Pérez',
  email: 'juan@ecobogota.co',
  passwordHash: bcrypt.hashSync('demo1234', 10),
  role: 'ciudadano',
  localidad: 'Kennedy',
  cedula: '1020456789',
  initials: 'JP',
  createdAt: new Date().toISOString(),
};
users.set(seedUser.email, seedUser);

const makeInitials = (name: string) =>
  name.split(' ').map((w) => w[0]).join('').substring(0, 2).toUpperCase();

// ─── Health ───────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ service: 'Auth Service', status: 'online', latency: Math.floor(Math.random() * 5) + 6 });
});

// ─── Register ─────────────────────────────────────────────────────────
app.post('/register', async (req, res) => {
  const { name, email, password, role, localidad, cedula } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: 'Campos requeridos: name, email, password, role' });
  }
  if (users.has(email)) {
    return res.status(409).json({ error: 'El correo ya está registrado' });
  }

  const user: User = {
    id: `usr-${Date.now()}`,
    name,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role,
    localidad,
    cedula,
    initials: makeInitials(name),
    createdAt: new Date().toISOString(),
  };

  users.set(email, user);

  try {
    await producer.send({
      topic: 'notificaciones',
      messages: [{ value: JSON.stringify({ type: 'USER_REGISTERED', userId: user.id, email, role }) }],
    });
  } catch { /* kafka opcional */ }

  const { passwordHash: _ph, ...safeUser } = user;
  const token = jwt.sign({ sub: user.id, email, role, name, initials: user.initials }, JWT_SECRET, { expiresIn: '24h' });

  return res.status(201).json({ user: safeUser, token });
});

// ─── Login ────────────────────────────────────────────────────────────
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // Demo: cualquier email/password funciona si no existe el usuario
  let user = users.get(email);
  if (!user) {
    // Crear usuario demo al vuelo
    const demoName = email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').trim() || 'Usuario Demo';
    user = {
      id: `usr-demo-${Date.now()}`,
      name: demoName,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: 'ciudadano',
      localidad: 'Chapinero',
      initials: makeInitials(demoName),
      createdAt: new Date().toISOString(),
    };
    users.set(email, user);
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role, name: user.name, initials: user.initials, localidad: user.localidad },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  const { passwordHash: _ph, ...safeUser } = user;
  return res.json({ user: safeUser, token });
});

// ─── Verify ───────────────────────────────────────────────────────────
app.get('/verify', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ valid: false });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return res.json({ valid: true, payload });
  } catch {
    return res.status(401).json({ valid: false });
  }
});

// ─── Start ────────────────────────────────────────────────────────────
async function start() {
  try {
    await producer.connect();
  } catch { console.warn('[Auth] Kafka no disponible'); }

  app.listen(PORT, () => console.log(`[Auth Service] Puerto ${PORT}`));
}
start();
