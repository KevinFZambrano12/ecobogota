# 🌱 EcoBogotá — Gestión Distribuida de Residuos Sólidos

**Universidad Manuela Beltrán · Sistemas Distribuidos 2026**  
Laura Aviles · Nicolás Núñez · Juan Diego Pinzón · Kevin Zambrano

---

## ⚡ Inicio rápido (1 comando)

```bash
./start.sh
```

Accede a **http://localhost:3000** — usa cualquier email y contraseña.

---

## 🏗 Arquitectura

```
Cliente Web (React + TypeScript + Vite)
         ↓ HTTPS / nginx proxy
┌─────────────────────────────────────┐
│           API Gateway :8080         │  ← Punto único de entrada, JWT auth
└────────┬──────────┬────────────────┘
         ↓          ↓           ↓
  Auth :3001   Report :3002  Analytics :3004
         ↘          ↓           ↙
         ┌──────────────────────┐
         │   Apache Kafka :9092 │  ← Event bus asíncrono
         └──────────────────────┘
                    ↓
         Notification Service :3003  ← Consumer Kafka
```

### Topics Kafka
| Topic | Productor | Consumidor |
|-------|-----------|------------|
| `reportes.creados` | Report Service | Analytics, Notification |
| `reportes.actualizados` | Report Service | Analytics, Notification |
| `alertas.generadas` | Report Service | Notification |
| `notificaciones` | Auth Service | Notification |

---

## 🛠 Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| API Gateway | Node.js + Express + http-proxy-middleware |
| Microservicios | Node.js + Express + TypeScript |
| Mensajería | Apache Kafka + Zookeeper (Confluent 7.6) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Contenedores | Docker + Docker Compose |
| Web server | nginx (alpine) |

---

## 📦 Servicios

| Servicio | Puerto | Descripción |
|----------|--------|-------------|
| Frontend | 3000 | UI React (servida por nginx) |
| API Gateway | 8080 | Proxy + autenticación JWT |
| Auth Service | 3001 | Login, registro, tokens |
| Report Service | 3002 | CRUD reportes + eventos Kafka |
| Notification Service | 3003 | Consumer Kafka, historial |
| Analytics Service | 3004 | Métricas y estadísticas |
| Kafka | 9092 | Event broker |

---

## 🔌 Endpoints principales

### Auth
```
POST /api/auth/login      { email, password }  → { token, user }
POST /api/auth/register   { name, email, password, role }
GET  /api/auth/verify     Authorization: Bearer <token>
```

### Reportes (requiere JWT)
```
GET    /api/reportes?estado=&localidad=&urgencia=&q=
POST   /api/reportes      { titulo, localidad, tipo, urgencia, descripcion }
PATCH  /api/reportes/:id  { estado, ... }
DELETE /api/reportes/:id
```

### Analytics (requiere JWT)
```
GET /api/analytics/stats   → KPIs, timeline, por tipo, por localidad
```

### Sistema
```
GET /api/status            → Estado de todos los microservicios
GET /health                → Health check del gateway
```

---

## 🚀 Comandos Docker

```bash
# Levantar todo
./start.sh
# o manualmente:
docker-compose up --build -d

# Ver logs en tiempo real
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f report-service

# Detener sin borrar datos
docker-compose stop

# Detener y limpiar todo
docker-compose down -v

# Reconstruir un servicio específico
docker-compose up --build -d api-gateway
```

---

## 📁 Estructura del proyecto

```
ecobogota/
├── docker-compose.yml
├── start.sh
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vite.config.ts
│   └── src/
│       ├── App.tsx
│       ├── lib/api.ts          ← Cliente HTTP centralizado
│       ├── hooks/
│       │   ├── use-auth.ts
│       │   └── use-toast.ts
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Shell.tsx
│       │   │   └── Sidebar.tsx
│       │   └── shared/
│       │       ├── Badge.tsx
│       │       └── KPICard.tsx
│       └── pages/
│           ├── LoginPage.tsx
│           ├── RegisterPage.tsx
│           ├── DashboardPage.tsx
│           ├── ReportarPage.tsx
│           ├── ReportesPage.tsx
│           └── InternalPages.tsx  ← Alertas, Stats, Historial, Arquitectura
└── services/
    ├── api-gateway/
    ├── auth-service/
    ├── report-service/
    ├── notification-service/
    └── analytics-service/
```

---

## 📋 Requisitos

- Docker Desktop ≥ 24 (o Docker Engine + Compose plugin)
- 4 GB RAM disponibles (Kafka + todos los servicios)
- Puertos libres: 3000, 3001, 3002, 3004, 8080, 9092

---

## 👥 Autores

| Nombre | Email |
|--------|-------|
| Laura Katherine Aviles Reina | lauraaviles.kr@academia.umb.edu.co |
| Nicolas Esteban Núñez Santa | nicolasnunez.es@academia.umb.edu.co |
| Juan Diego Pinzón Fontecha | diegopinzon.jf@academia.umb.edu.co |
| Kevin Felipe Zambrano Guaca | kevinzambrano.fg@academia.umb.edu.co |

**Docente:** Juan José Osorio Tabares  
**Curso:** Ingeniería de Software — Sistemas Distribuidos · UMB 2026
