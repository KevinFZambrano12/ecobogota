import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type AnalyticsStats, type ServiceStatus } from '../lib/api'
import KPICard from '../components/shared/KPICard'

const LOCALIDADES_DATA: [string, number][] = [
  ['Usaquén',23],['Chapinero',18],['Santa Fe',12],['San Cristóbal',31],
  ['Usme',28],['Tunjuelito',15],['Bosa',42],['Kennedy',56],['Fontibón',24],
  ['Engativá',38],['Suba',45],['Barrios Unidos',11],['Teusaquillo',9],
  ['Los Mártires',7],['Antonio Nariño',8],['Puente Aranda',19],
  ['La Candelaria',6],['Rafael Uribe',22],['Ciudad Bolívar',48],['Sumapaz',3],
]

const ACTIVITY = [
  { titulo: 'Nuevo reporte creado',  localidad: 'Kennedy',  time: 'Hace 5 min' },
  { titulo: 'Reporte asignado',      localidad: 'Suba',     time: 'Hace 12 min' },
  { titulo: 'Reporte resuelto',      localidad: 'Usaquén',  time: 'Hace 23 min' },
  { titulo: 'Nuevo reporte creado',  localidad: 'Bosa',     time: 'Hace 34 min' },
]

export default function DashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats]           = useState<AnalyticsStats | null>(null)
  const [services, setServices]     = useState<ServiceStatus[]>([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    Promise.all([api.analytics.stats(), api.status()])
      .then(([s, sv]) => { setStats(s); setServices(sv) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex h-full">
      {/* Main */}
      <div className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>

        {/* KPIs */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <KPICard value={loading ? '…' : stats?.activos ?? 24}    label="Reportes activos"    color="#3B82F6" />
          <KPICard value={loading ? '…' : stats?.resueltos ?? 186}  label="Resueltos este mes"  color="#10B981" />
          <KPICard value={loading ? '…' : `${stats?.tiempoPromedio ?? 2.3}d`} label="Tiempo promedio" color="#8B5CF6" />
          <KPICard value={loading ? '…' : stats?.localidadesActivas ?? 18} label="Localidades activas" color="#F59E0B" />
        </div>

        {/* Localidades */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-gray-900">Localidades de Bogotá</h2>
            <span className="text-xs text-gray-400">Reportes activos por zona</span>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {LOCALIDADES_DATA.map(([name, count]) => (
              <div
                key={name}
                onClick={() => navigate(`/reportes?localidad=${name}`)}
                className="relative bg-white border border-gray-200 rounded-xl p-3 cursor-pointer hover:bg-gray-50 hover:shadow-md transition-all"
              >
                <span className="absolute top-2 right-3 text-sm font-semibold text-green-500">{count}</span>
                <div className="text-gray-400 text-base mb-1">📍</div>
                <p className="text-xs text-gray-700 font-medium leading-tight">{name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-72 flex-shrink-0 bg-white border-l border-gray-200 p-5 overflow-y-auto">
        {/* Estado del sistema */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span>📡</span> Estado del Sistema
          </h3>
          {(services.length > 0 ? services : [
            { service: 'API Gateway', status: 'online', latency: 12 },
            { service: 'Auth Service', status: 'online', latency: 8 },
            { service: 'Report Service', status: 'online', latency: 15 },
            { service: 'User Service', status: 'online', latency: 11 },
            { service: 'Notification Service', status: 'online', latency: 9 },
          ]).slice(0, 6).map((s) => (
            <div key={s.service || (s as {name?: string}).name} className="flex items-center gap-2.5 py-2 border-b border-gray-100 last:border-0">
              <span className="status-dot" />
              <span className="flex-1 text-sm text-gray-700">{s.service || (s as {name?: string}).name}</span>
              <span className="text-xs text-gray-400">{s.latency}ms</span>
            </div>
          ))}
        </div>

        {/* Actividad reciente */}
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <span>⏱</span> Actividad Reciente
          </h3>
          {ACTIVITY.map((a, i) => (
            <div key={i} className="flex gap-2.5 py-2.5 border-b border-gray-100 last:border-0">
              <div className="w-7 h-7 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs text-green-600">✓</span>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-800">{a.titulo}</p>
                <p className="text-xs text-gray-500">{a.localidad}</p>
                <p className="text-xs text-gray-400 mt-0.5">⏰ {a.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
