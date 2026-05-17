import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type Reporte } from '../lib/api'
import Badge from '../components/shared/Badge'

const LOCALIDADES = ['Todas','Usaquén','Chapinero','Santa Fe','San Cristóbal','Usme','Tunjuelito','Bosa','Kennedy','Fontibón','Engativá','Suba','Barrios Unidos','Teusaquillo','Los Mártires','Antonio Nariño','Puente Aranda','La Candelaria','Rafael Uribe Uribe','Ciudad Bolívar','Sumapaz']

export default function ReportesPage() {
  const navigate = useNavigate()
  const [reportes,  setReportes]  = useState<Reporte[]>([])
  const [loading,   setLoading]   = useState(true)
  const [q,         setQ]         = useState('')
  const [estado,    setEstado]    = useState('Todos')
  const [localidad, setLocalidad] = useState('Todas')
  const [urgencia,  setUrgencia]  = useState('Todas')

  const fetchData = useCallback(() => {
    setLoading(true)
    const params: Record<string,string> = {}
    if (q) params.q = q
    if (estado !== 'Todos') params.estado = estado
    if (localidad !== 'Todas') params.localidad = localidad
    if (urgencia !== 'Todas') params.urgencia = urgencia
    api.reportes.list(params)
      .then((r)=>setReportes(r.data))
      .catch(()=>{})
      .finally(()=>setLoading(false))
  }, [q, estado, localidad, urgencia])

  useEffect(()=>{ fetchData() }, [])

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Reportes</h1>
        <button type="button" className="btn-primary" onClick={()=>navigate('/reportar')}>+ Nuevo reporte</button>
      </div>

      <div className="card p-4 mb-5 flex gap-3 flex-wrap items-center">
        <input className="input-field flex-1 min-w-40" placeholder="🔍 Buscar reportes..." value={q}
          onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setQ(e.target.value)} />
        <select className="input-field w-auto min-w-36" value={estado} onChange={(e: React.ChangeEvent<HTMLSelectElement>)=>setEstado(e.target.value)}>
          {['Todos','Pendiente','En proceso','Resuelto'].map((v)=><option key={v} value={v}>{v}</option>)}
        </select>
        <select className="input-field w-auto min-w-36" value={localidad} onChange={(e: React.ChangeEvent<HTMLSelectElement>)=>setLocalidad(e.target.value)}>
          {LOCALIDADES.map((v)=><option key={v} value={v}>{v}</option>)}
        </select>
        <select className="input-field w-auto min-w-32" value={urgencia} onChange={(e: React.ChangeEvent<HTMLSelectElement>)=>setUrgencia(e.target.value)}>
          {['Todas','Baja','Media','Alta','Crítica'].map((v)=><option key={v} value={v}>{v}</option>)}
        </select>
        <button type="button" className="btn-primary" style={{padding:'10px 16px',fontSize:'13px'}} onClick={fetchData}>Filtrar</button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Cargando reportes...</div>
      ) : reportes.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No se encontraron reportes</div>
      ) : (
        <div className="space-y-3">
          {reportes.map((r)=>(
            <div key={r.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Badge type="urgencia" value={r.urgencia} />
                  <span className="text-xs text-gray-400">{r.id}</span>
                </div>
                <Badge type="estado" value={r.estado} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{r.titulo}</h3>
              <div className="flex gap-4 text-xs text-gray-500 mb-1">
                <span>📍 {r.localidad}{r.direccion?` · ${r.direccion}`:''}</span>
                <span>🗑 {r.tipo}</span>
              </div>
              <p className="text-sm text-gray-500 truncate">{r.descripcion}</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-gray-400">{r.fecha}</span>
                <button type="button" className="text-sm font-medium hover:underline" style={{color:'#1A7A4A',background:'none',border:'none',cursor:'pointer'}}>Ver detalles →</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
