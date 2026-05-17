<div align="center">

<img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white" />
<img src="https://img.shields.io/badge/TypeScript-5.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/Node.js-20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
<img src="https://img.shields.io/badge/Apache_Kafka-7.6-231F20?style=for-the-badge&logo=apachekafka&logoColor=white" />
<img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" />

# 🌱 EcoBogotá

### Aplicación distribuida inteligente basada en microservicios para la gestión eficiente de residuos sólidos en Bogotá

*Universidad Manuela Beltrán — Ingeniería de Software — Sistemas Distribuidos 2026*

</div>

---

## 👥 Autores

| Nombre | Correo |
|--------|--------|
| Laura Katherine Aviles Reina | lauraaviles.kr@academia.umb.edu.co |
| Nicolas Esteban Núñez Santa | nicolasnunez.es@academia.umb.edu.co |
| Juan Diego Pinzón Fontecha | diegopinzon.jf@academia.umb.edu.co |
| Kevin Felipe Zambrano Guaca | kevinzambrano.fg@academia.umb.edu.co |

**Docente:** Juan José Osorio Tabares

---

## 📋 Descripción

EcoBogotá es una plataforma distribuida que conecta ciudadanos, autoridades ambientales y empresas de recolección para reportar y gestionar incidencias de residuos sólidos en las 20 localidades de Bogotá en tiempo real.

El sistema implementa una **arquitectura de microservicios** con comunicación asíncrona mediante **Apache Kafka**, un **API Gateway** como punto único de entrada, y autenticación basada en **JWT**.

---

## ⚡ Inicio rápido

### Prerrequisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) ≥ 24
- 4 GB RAM disponibles
- Puertos libres: `3000`, `3001`, `3002`, `3004`, `8080`, `9092`

### Levantar el proyecto

```bash
# Clonar el repositorio
git clone https://github.com/<usuario>/ecobogota.git
cd ecobogota

# Opción A — Script automático
./start.sh

# Opción B — Docker Compose directamente
docker-compose up --build -d
```

### Acceder

| Servicio | URL |
|----------|-----|
| **Frontend (UI)** | http://localhost:3000 |
| **API Gateway** | http://localhost:8080 |
| **Auth Service** | http://localhost:3001 |
| **Report Service** | http://localhost:3002 |
| **Analytics Service** | http://localhost:3004 |

> **Credenciales demo:** cualquier email y contraseña funcionan. El sistema crea el usuario automáticamente.

---

## 🏗 Arquitectura

```
┌─────────────────────────────────────────────────────┐
│           Cliente Web  (React + TypeScript)          │
│                nginx :80 → localhost:3000            │
└─────────────────────────┬───────────────────────────┘
                          │ HTTP
                          ▼
┌─────────────────────────────────────────────────────┐
│                  API Gateway :8080                   │
│         JWT Auth · Rate Limiting · Routing           │
└──────────┬──────────────┬──────────────┬────────────┘
           │              │              │
           ▼              ▼              ▼
    ┌──────────┐   ┌──────────┐   ┌──────────────┐
    │   Auth   │   │  Report  │   │  Analytics   │
    │ Service  │   │ Service  │   │   Service    │
    │  :3001   │   │  :3002   │   │    :3004     │
    └──────────┘   └────┬─────┘   └──────┬───────┘
                        │                │
                        ▼                ▼
           ┌────────────────────────────────────┐
           │          Apache Kafka :9092         │
           │  Event Bus — Zookeeper :2181        │
           └────────────────┬───────────────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │  Notification Service │
                 │        :3003          │
                 └──────────────────────┘
```

### Topics Kafka

| Topic | Productor | Consumidores |
|-------|-----------|--------------|
| `reportes.creados` | Report Service | Analytics, Notification |
| `reportes.actualizados` | Report Service | Analytics, Notification |
| `alertas.generadas` | Report Service | Notification |
| `notificaciones` | Auth Service | Notification |

---

## 🛠 Stack tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Frontend | React + TypeScript + Vite | 18 / 5.3 / 5.1 |
| Estilos | Tailwind CSS | 3.4 |
| Web server | nginx | alpine |
| API Gateway | Node.js + Express | 20 / 4.18 |
| Microservicios | Node.js + Express + TypeScript | 20 / 4.18 / 5.3 |
| Mensajería | Apache Kafka + Zookeeper | Confluent 7.6 |
| Autenticación | JWT + bcryptjs | — |
| Contenedores | Docker + Docker Compose | ≥ 24 |

---

## 📦 Microservicios

### API Gateway `:8080`
Punto único de entrada. Responsable de:
- Verificación de tokens JWT en rutas protegidas
- Routing hacia los microservicios internos mediante `fetch`
- CORS centralizado
- Health check global del sistema (`GET /api/status`)

### Auth Service `:3001`
Gestión de identidad. Expone:
```
POST /login      → { token, user }
POST /register   → { token, user }
GET  /verify     → { valid, payload }
GET  /health
```

### Report Service `:3002`
CRUD de reportes + publicación de eventos Kafka. Expone:
```
GET    /reportes?estado=&localidad=&urgencia=&q=
POST   /reportes
PATCH  /reportes/:id
DELETE /reportes/:id
GET    /health
```
Publica en `reportes.creados`, `reportes.actualizados` y `alertas.generadas` (si urgencia es Alta/Crítica).

### Notification Service `:3003`
Consumer Kafka. Escucha todos los topics y mantiene un historial de notificaciones en memoria. Sin puerto expuesto al exterior.

### Analytics Service `:3004`
Consumer Kafka + generación de métricas agregadas. Expone:
```
GET /stats   → KPIs, timeline, distribución por tipo y localidad
GET /health
```

---

## 📁 Estructura del proyecto

```
ecobogota/
├── docker-compose.yml
├── start.sh
├── README.md
│
├── frontend/
│   ├── Dockerfile              # Multi-stage: build Vite → nginx
│   ├── nginx.conf              # Proxy /api → api-gateway interno
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── src/
│       ├── App.tsx             # Router principal (react-router-dom)
│       ├── main.tsx
│       ├── index.css           # Tailwind + clases custom
│       ├── vite-env.d.ts       # Referencias de tipos globales
│       ├── lib/
│       │   └── api.ts          # Cliente HTTP centralizado
│       ├── hooks/
│       │   ├── use-auth.ts
│       │   └── use-toast.ts
│       ├── components/
│       │   ├── layout/
│       │   │   ├── Shell.tsx   # Layout principal con sidebar
│       │   │   └── Sidebar.tsx # Navegación lateral
│       │   └── shared/
│       │       ├── Badge.tsx   # Badges de urgencia/estado
│       │       └── KPICard.tsx # Tarjetas de métricas
│       └── pages/
│           ├── LoginPage.tsx
│           ├── RegisterPage.tsx
│           ├── DashboardPage.tsx
│           ├── ReportarPage.tsx
│           ├── ReportesPage.tsx
│           └── InternalPages.tsx  # Alertas, Estadísticas, Historial, Arquitectura
│
└── services/
    ├── api-gateway/
    │   ├── Dockerfile
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/index.ts
    ├── auth-service/
    │   ├── Dockerfile
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/index.ts
    ├── report-service/
    │   ├── Dockerfile
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/index.ts
    ├── notification-service/
    │   ├── Dockerfile
    │   ├── package.json
    │   ├── tsconfig.json
    │   └── src/index.ts
    └── analytics-service/
        ├── Dockerfile
        ├── package.json
        ├── tsconfig.json
        └── src/index.ts
```

---

## 🔌 API Reference

### Autenticación

Todas las rutas excepto `/api/auth/*` requieren header:
```
Authorization: Bearer <token>
```

### Endpoints completos

```bash
# Health checks
GET  http://localhost:8080/health
GET  http://localhost:8080/api/status

# Auth
POST http://localhost:8080/api/auth/login
POST http://localhost:8080/api/auth/register
GET  http://localhost:8080/api/auth/verify

# Reportes (requiere JWT)
GET    http://localhost:8080/api/reportes
GET    http://localhost:8080/api/reportes?estado=Pendiente&localidad=Kennedy&urgencia=Alta
POST   http://localhost:8080/api/reportes
PATCH  http://localhost:8080/api/reportes/:id
DELETE http://localhost:8080/api/reportes/:id

# Analytics (requiere JWT)
GET  http://localhost:8080/api/analytics/stats
```

### Ejemplo: crear reporte

```bash
curl -X POST http://localhost:8080/api/reportes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "titulo": "Acumulación de escombros",
    "descripcion": "Material de construcción abandonado en el andén",
    "localidad": "Kennedy",
    "direccion": "Calle 38 Sur # 79-40",
    "tipo": "Escombros",
    "urgencia": "Alta"
  }'
```

---

## 🐳 Comandos Docker útiles

```bash
# Ver estado de todos los contenedores
docker-compose ps

# Ver logs en tiempo real
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f report-service

# Reconstruir un solo servicio
docker-compose up --build -d api-gateway

# Detener sin borrar datos
docker-compose stop

# Detener y limpiar contenedores
docker-compose down

# Limpiar todo incluyendo volúmenes de Kafka
docker-compose down -v

# Volver a levantar (sin rebuild, usa imágenes cacheadas)
docker-compose up -d
```

---

## 📊 Funcionalidades

| Módulo | Descripción |
|--------|-------------|
| **Dashboard** | KPIs en tiempo real, mapa de 20 localidades, estado de microservicios con latencia |
| **Reportar** | Formulario con tipo de residuo, urgencia, localidad, descripción y evidencia fotográfica |
| **Reportes** | Listado con filtros por estado, localidad, urgencia y búsqueda de texto |
| **Alertas** | Incidencias críticas y altas generadas automáticamente vía Kafka |
| **Estadísticas** | Gráfico de área temporal + donut por tipo de residuo + KPIs del Analytics Service |
| **Historial** | Timeline de reportes procesados y resueltos |
| **Arquitectura** | Diagrama interactivo del sistema con latencias en tiempo real |

---

## ⚙️ Variables de entorno

Las variables están configuradas en `docker-compose.yml`. Para desarrollo local:

| Variable | Valor por defecto | Descripción |
|----------|------------------|-------------|
| `JWT_SECRET` | `ecobogota_secret_2026` | Clave para firmar tokens |
| `KAFKA_BROKERS` | `kafka:29092` | Broker Kafka interno |
| `AUTH_SERVICE_URL` | `http://auth-service:3001` | URL interna del auth |
| `REPORT_SERVICE_URL` | `http://report-service:3002` | URL interna del report |
| `ANALYTICS_SERVICE_URL` | `http://analytics-service:3004` | URL interna del analytics |

---

## 📝 Notas del prototipo

- Los datos se almacenan **en memoria** (se reinician al bajar los contenedores). Esto es intencional para el prototipo académico.
- El módulo de IA para clasificación automática tiene alcance básico (priorización por reglas).
- No se integran bases de datos gubernamentales externas ni gestión logística de rutas.
- La implementación funcional estimada es del **80%** según el alcance definido en el documento del proyecto.

---

## 📚 Referencias

- Newman, S. (2021). *Building Microservices* (2nd ed.). O'Reilly Media.
- Kleppmann, M. (2017). *Designing Data-Intensive Applications*. O'Reilly Media.
- Kasaram, C. R. (2023). Harnessing asynchronous patterns with event-driven Kafka and microservices architectures. *Journal of AI & Cloud Computing*, 2(4).

---

<div align="center">
  Hecho con ♻️ por el equipo EcoBogotá · UMB 2026
</div>
