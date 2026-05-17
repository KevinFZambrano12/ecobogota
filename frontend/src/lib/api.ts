const BASE = 'http://localhost:8080/api'

function getToken(): string | null {
  return sessionStorage.getItem('eco_token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Error desconocido' }))
    throw new Error((err as { error?: string }).error || `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (data: RegisterPayload) =>
      request<{ token: string; user: User }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  reportes: {
    list: (params?: Record<string, string>) => {
      const q = params ? '?' + new URLSearchParams(params).toString() : ''
      return request<{ total: number; data: Reporte[] }>(`/reportes${q}`)
    },
    get: (id: string) => request<Reporte>(`/reportes/${id}`),
    create: (data: Partial<Reporte>) =>
      request<Reporte>('/reportes', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<Reporte>) =>
      request<Reporte>(`/reportes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: string) => request<void>(`/reportes/${id}`, { method: 'DELETE' }),
  },
  analytics: {
    stats: () => request<AnalyticsStats>('/analytics/stats'),
  },
  status: () => request<ServiceStatus[]>('/status'),
}

// Types
export interface User {
  id: string
  name: string
  email: string
  role: 'ciudadano' | 'autoridad' | 'empresa'
  localidad?: string
  initials: string
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  role: string
  localidad?: string
  cedula?: string
}

export interface Reporte {
  id: string
  titulo: string
  descripcion: string
  localidad: string
  direccion: string
  tipo: string
  urgencia: 'Baja' | 'Media' | 'Alta' | 'Crítica'
  estado: 'Pendiente' | 'En proceso' | 'Resuelto'
  ciudadanoNombre: string
  fecha: string
  updatedAt: string
}

export interface AnalyticsStats {
  total: number
  resueltos: number
  activos: number
  tasaResolucion: number
  tiempoPromedio: number
  localidadesActivas: number
  porTipo: Record<string, number>
  porLocalidad: Record<string, number>
  timeline: { fecha: string; count: number }[]
  kpis: Record<string, { valor: string | number; cambio: string; tipo: 'up' | 'down' | 'neutral' }>
}

export interface ServiceStatus {
  service: string
  status: string
  latency: number
}
