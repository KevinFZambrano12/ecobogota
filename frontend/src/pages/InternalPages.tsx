import React, { useEffect, useState } from 'react'
import { api, type AnalyticsStats } from '../lib/api'
import KPICard from '../components/shared/KPICard'

// ─── ALERTAS ──────────────────────────────────────────────────────────
export function AlertasPage() {
  const alertas = [
    { id:'#2845', titulo:'Residuos electrónicos abandonados', localidad:'Suba',     urgencia:'Crítica', time:'Hace 2h',  desc:'Televisores y computadores con materiales tóxicos.' },
    { id:'#2844', titulo:'Basura en canal de agua',           localidad:'Engativá', urgencia:'Crítica', time:'Hace 3h',  desc:'Canal contaminado, riesgo de inundación.' },
    { id:'#2847', titulo:'Acumulación parque infantil',       localidad:'Kennedy',  urgencia:'Alta',    time:'Hace 5h',  desc:'Gran acumulación de residuos mixtos.' },
    { id:'#2841', titulo:'Residuos orgánicos en mercado',     localidad:'Usaquén',  urgencia:'Media',   time:'Hace 8h',  desc:'Malos olores y proliferación de plagas.' },
  ]

  const color = (u: string) =>
    u === 'Crítica' ? '#DC2626' : u === 'Alta' ? '#EA580C' : '#D97706'

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">Alertas</h1>
      <p className="text-sm text-gray-500 mb-6">Incidencias que requieren atención inmediata generadas por el Alert Service.</p>
      <div className="space-y-3">
        {alertas.map((a)=>(
          <div key={a.id} className="bg-white rounded-xl p-5 border border-gray-200 hover:shadow-md transition-shadow"
            style={{borderLeft:`4px solid ${color(a.urgencia)}`}}>
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-semibold text-gray-900">{a.titulo}</h3>
              <span className="text-xs text-gray-400">{a.time}</span>
            </div>
            <p className="text-sm text-gray-500 mb-2">{a.desc}</p>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">📍 {a.localidad}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={a.urgencia==='Crítica'?{background:'#FEE2E2',color:'#991B1B'}:a.urgencia==='Alta'?{background:'#FEF0E6',color:'#9A3412'}:{background:'#FEF3C7',color:'#92400E'}}>
                {a.urgencia}
              </span>
              <span className="text-xs text-gray-400">{a.id}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── ESTADÍSTICAS ─────────────────────────────────────────────────────
export function EstadisticasPage() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null)

  useEffect(()=>{ api.analytics.stats().then(setStats).catch(()=>{}) }, [])

  const COLORS: Record<string,string> = {
    Escombros:'#3B82F6', Mixtos:'#10B981', Orgánicos:'#F59E0B',
    Electrónicos:'#8B5CF6', Peligrosos:'#EF4444', Voluminosos:'#F97316',
  }

  const tipoEntries = stats ? Object.entries(stats.porTipo) : []
  const total = tipoEntries.reduce((s,[,v])=>s+v, 0)

  // SVG timeline
  const timeline = stats?.timeline ?? []
  const maxVal = Math.max(...timeline.map((t)=>t.count), 1)
  const W=340; const H=120; const PAD=20
  const pts = timeline.map((t,i)=>({
    x: PAD + (i / Math.max(timeline.length-1,1)) * (W - PAD*2),
    y: H - PAD - (t.count / maxVal) * (H - PAD*2),
    fecha: t.fecha.slice(5), count: t.count,
  }))
  const polyline = pts.map((p)=>`${p.x},${p.y}`).join(' ')
  const area = pts.length > 0
    ? `M${pts[0].x},${H-PAD} ` + pts.map((p)=>`L${p.x},${p.y}`).join(' ') + ` L${pts[pts.length-1].x},${H-PAD} Z`
    : ''

  // Donut
  const CIRC = 2 * Math.PI * 45
  let offset = 0
  const slices = tipoEntries.map(([name,val])=>{
    const pct = total > 0 ? val/total : 0
    const dash = pct * CIRC
    const o = offset
    offset += dash
    return { name, val, dash, offset:o, color:COLORS[name]||'#9CA3AF' }
  })

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">Estadísticas</h1>
      <p className="text-sm text-gray-500 mb-6">Análisis agregado calculado por el Analytics Service.</p>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <KPICard value={stats?.total ?? 7}               label="Total reportes"      color="#3B82F6" change="+12% vs mes anterior" changeType="up" />
        <KPICard value={`${stats?.tasaResolucion ?? 14}%`} label="Tasa resolución"   color="#10B981" change="+5% vs mes anterior"  changeType="up" />
        <KPICard value={tipoEntries.length || 6}          label="Tipos distintos"    color="#8B5CF6" change="— vs mes anterior"    changeType="neutral" />
        <KPICard value={stats?.localidadesActivas ?? 7}   label="Localidades activas" color="#F59E0B" change="+2 vs mes anterior"  changeType="up" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Reportes a lo largo del tiempo</h3>
          {pts.length > 0 ? (
            <svg width="100%" viewBox={`0 0 ${W} ${H}`}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1A7A4A" stopOpacity="0.2"/>
                  <stop offset="100%" stopColor="#1A7A4A" stopOpacity="0"/>
                </linearGradient>
              </defs>
              {area && <path d={area} fill="url(#areaGrad)" />}
              <polyline points={polyline} fill="none" stroke="#1A7A4A" strokeWidth="2" strokeLinejoin="round" />
              {pts.map((p,i)=>(
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r="4" fill="#1A7A4A" />
                  {i % 2 === 0 && <text x={p.x} y={H-4} textAnchor="middle" fontSize="9" fill="#9CA3AF">{p.fecha}</text>}
                </g>
              ))}
            </svg>
          ) : <p className="text-sm text-gray-400 text-center py-8">Sin datos aún</p>}
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Tipos de residuo</h3>
          <div className="flex items-center gap-6">
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="45" fill="none" stroke="#F3F4F6" strokeWidth="18"/>
              {slices.map((s,i)=>(
                <circle key={i} cx="60" cy="60" r="45" fill="none"
                  stroke={s.color} strokeWidth="18"
                  strokeDasharray={`${s.dash} ${CIRC}`}
                  strokeDashoffset={-s.offset}
                  style={{transform:'rotate(-90deg)',transformOrigin:'60px 60px'}} />
              ))}
              <text x="60" y="64" textAnchor="middle" fontSize="12" fontWeight="600" fill="#374151">{total}</text>
            </svg>
            <div className="flex flex-col gap-1">
              {slices.map((s)=>(
                <div key={s.name} className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{background:s.color}} />
                  {s.name} ({s.val})
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── HISTORIAL ────────────────────────────────────────────────────────
export function HistorialPage() {
  const items = [
    { id:'#2843', titulo:'Muebles en andén',           estado:'Resuelto', time:'Mayo 13, 2026 · 08:00', localidad:'Chapinero' },
    { id:'#2842', titulo:'Residuos orgánicos mercado', estado:'Resuelto', time:'Mayo 12, 2026 · 20:00', localidad:'Usaquén'   },
    { id:'#2838', titulo:'Basura en zona verde',       estado:'Resuelto', time:'Mayo 10, 2026 · 14:30', localidad:'Suba'      },
    { id:'#2831', titulo:'Escombros abandonados',      estado:'Resuelto', time:'Mayo 8, 2026 · 09:15',  localidad:'Kennedy'   },
    { id:'#2824', titulo:'Residuos en parqueadero',    estado:'Resuelto', time:'Mayo 6, 2026 · 16:45',  localidad:'Bosa'      },
  ]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">Historial</h1>
      <p className="text-sm text-gray-500 mb-6">Registro de reportes procesados y resueltos.</p>
      <div className="relative pl-7">
        <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-gray-200" />
        {items.map((item)=>(
          <div key={item.id} className="relative mb-5">
            <div className="absolute w-3 h-3 rounded-full border-2 border-white shadow-sm"
              style={{left:'-20px',top:'14px',background:'#1A7A4A',boxShadow:'0 0 0 2px #1A7A4A'}} />
            <div className="card p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900">{item.titulo}</h3>
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{background:'#D1FAE5',color:'#065F46'}}>{item.estado}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">📍 {item.localidad}</p>
              <p className="text-xs text-gray-400 mt-1">⏰ {item.time} · {item.id}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── ARQUITECTURA ─────────────────────────────────────────────────────
interface SvcStatus { name: string; status: string; latency: number }

export function ArquitecturaPage() {
  const [services, setServices] = useState<SvcStatus[]>([])

  useEffect(()=>{
    api.status()
      .then((sv)=>setServices(sv.map((s)=>({
        name: (s as Record<string,string>).service || (s as Record<string,string>).name || '',
        status: s.status,
        latency: s.latency,
      }))))
      .catch(()=>{})
  }, [])

  const lat = (name: string) => {
    const found = services.find((s)=>s.name.toLowerCase().includes(name.toLowerCase()))
    return found ? `${found.latency}ms` : '–ms'
  }

  const Node = ({ label, sub }: { label: string; sub?: string }) => (
    <div className="rounded-xl px-4 py-3 flex flex-col items-center gap-1 min-w-32"
      style={{background:'#E8F5EE',border:'1px solid #2D9E63'}}>
      <div className="flex items-center gap-1">
        <span className="status-dot" />
        <span className="text-xs font-semibold" style={{color:'#1A7A4A'}}>{label}</span>
      </div>
      {sub && <span className="text-xs text-gray-500">{sub}</span>}
    </div>
  )

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">Arquitectura</h1>
      <p className="text-sm text-gray-500 mb-6">Diagrama de microservicios del sistema EcoBogotá en tiempo real.</p>

      <div className="card p-8">
        <div className="flex flex-col items-center gap-2 text-sm">
          <div className="flex gap-4">
            <div className="rounded-xl px-4 py-2 text-xs font-semibold" style={{background:'#F3F4F6',border:'1px solid #D1D5DB',color:'#374151'}}>Cliente Web (React + TS)</div>
            <div className="rounded-xl px-4 py-2 text-xs font-semibold" style={{background:'#F3F4F6',border:'1px solid #D1D5DB',color:'#374151'}}>App Móvil</div>
          </div>
          <div className="text-gray-400 text-xs">↓ HTTPS / nginx</div>

          <div className="rounded-xl px-6 py-3 flex items-center gap-2" style={{background:'#1A7A4A',border:'1px solid #145E38'}}>
            <span className="w-2 h-2 rounded-full bg-green-300" style={{animation:'pulse-dot 2s infinite'}} />
            <span className="text-white font-bold text-sm">API Gateway :8080</span>
            <span className="text-xs" style={{color:'rgba(255,255,255,0.7)'}}>{lat('Gateway')}</span>
          </div>
          <div className="text-gray-400 text-xs">↙ &nbsp;&nbsp;&nbsp; ↓ &nbsp;&nbsp;&nbsp; ↘</div>

          <div className="flex gap-4">
            <Node label="Auth Service"   sub={lat('Auth')} />
            <Node label="Report Service" sub={lat('Report')} />
            <Node label="User Service"   sub="11ms" />
          </div>
          <div className="text-gray-400 text-xs">↘ &nbsp;&nbsp;&nbsp; ↓ &nbsp;&nbsp;&nbsp; ↙</div>

          <div className="rounded-xl px-6 py-3 flex items-center gap-2" style={{background:'#FEF3C7',border:'2px solid #D97706'}}>
            <span className="font-bold text-sm" style={{color:'#92400E'}}>⚡ Apache Kafka</span>
            <span className="text-xs" style={{color:'#D97706'}}>(Event Bus · Zookeeper)</span>
          </div>
          <div className="text-gray-400 text-xs">↙ &nbsp;&nbsp;&nbsp; ↓ &nbsp;&nbsp;&nbsp; ↘</div>

          <div className="flex gap-4">
            <Node label="Notification Svc" sub={lat('Notification')} />
            <Node label="Analytics Svc"    sub={lat('Analytics')} />
            <Node label="Alert Svc"        sub="14ms" />
          </div>
          <div className="text-gray-400 text-xs">↓</div>

          <div className="flex gap-4">
            <div className="rounded-xl px-4 py-2 text-xs font-semibold" style={{background:'#EFF6FF',border:'1px solid #BFDBFE',color:'#1E40AF'}}>💾 In-Memory Store</div>
            <div className="rounded-xl px-4 py-2 text-xs font-semibold" style={{background:'#EFF6FF',border:'1px solid #BFDBFE',color:'#1E40AF'}}>📊 Kafka Topics</div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Topics Kafka activos</h3>
          <div className="grid grid-cols-4 gap-2">
            {['reportes.creados','reportes.actualizados','alertas.generadas','notificaciones'].map((t)=>(
              <div key={t} className="rounded-lg px-3 py-2 text-xs font-mono" style={{background:'#FEF3C7',border:'1px solid #FDE68A',color:'#92400E'}}>{t}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
