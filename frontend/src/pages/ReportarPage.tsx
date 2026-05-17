import React, { useState } from 'react'
import { api } from '../lib/api'

const LOCALIDADES = ['Usaquén','Chapinero','Santa Fe','San Cristóbal','Usme','Tunjuelito','Bosa','Kennedy','Fontibón','Engativá','Suba','Barrios Unidos','Teusaquillo','Los Mártires','Antonio Nariño','Puente Aranda','La Candelaria','Rafael Uribe Uribe','Ciudad Bolívar','Sumapaz']
const TIPOS = [{id:'Orgánicos',icon:'🌿'},{id:'Escombros',icon:'🔨'},{id:'Peligrosos',icon:'⚠️'},{id:'Voluminosos',icon:'🛋'},{id:'Mixtos',icon:'🗑'},{id:'Electrónicos',icon:'💻'}]
const URGENCIAS = [
  {id:'Baja',    style:{border:'2px solid #9CA3AF',background:'#F3F4F6',color:'#374151'}},
  {id:'Media',   style:{border:'2px solid #D97706',background:'#FEF3C7',color:'#92400E'}},
  {id:'Alta',    style:{border:'2px solid #EA580C',background:'#FEF0E6',color:'#9A3412'}},
  {id:'Crítica', style:{border:'2px solid #DC2626',background:'#FEE2E2',color:'#991B1B'}},
]

interface Props { onToast: (msg: string, type?: 'success'|'error') => void }

export default function ReportarPage({ onToast }: Props) {
  const [localidad,   setLocalidad]   = useState('')
  const [direccion,   setDireccion]   = useState('')
  const [tipo,        setTipo]        = useState('Mixtos')
  const [urgencia,    setUrgencia]    = useState('Media')
  const [descripcion, setDescripcion] = useState('')
  const [titulo,      setTitulo]      = useState('')
  const [sending,     setSending]     = useState(false)

  const handleEnviar = async () => {
    if (!localidad||!tipo||!urgencia){onToast('Completa los campos requeridos','error');return}
    setSending(true)
    try {
      const r = await api.reportes.create({titulo:titulo||'Reporte ciudadano',descripcion,localidad,direccion,tipo,urgencia:urgencia as 'Baja'|'Media'|'Alta'|'Crítica'})
      onToast(`✓ Reporte enviado. ID: ${r.id}`)
      setTitulo('');setDescripcion('');setLocalidad('');setDireccion('')
    } catch { onToast('Error al enviar el reporte','error') }
    finally { setSending(false) }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Reportar incidencia</h1>

      <div className="card p-6 mb-4">
        <h2 className="text-base font-semibold text-gray-900 mb-4">📝 Título del reporte</h2>
        <input className="input-field" placeholder="Ej. Acumulación de basura parque infantil" value={titulo}
          onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setTitulo(e.target.value)} />
      </div>

      <div className="card p-6 mb-4">
        <h2 className="text-base font-semibold text-gray-900 mb-4">📍 Ubicación <span className="text-red-500">*</span></h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Localidad</label>
            <select className="input-field" value={localidad} onChange={(e: React.ChangeEvent<HTMLSelectElement>)=>setLocalidad(e.target.value)}>
              <option value="">Selecciona una localidad...</option>
              {LOCALIDADES.map((l)=><option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
            <input className="input-field" placeholder="Calle 123 # 45-67" value={direccion}
              onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setDireccion(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card p-6 mb-4">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Tipo de Residuo</h2>
        <div className="grid grid-cols-3 gap-3">
          {TIPOS.map((t)=>(
            <button key={t.id} type="button" onClick={()=>setTipo(t.id)}
              className="py-4 px-3 rounded-xl flex flex-col items-center gap-2 text-sm font-medium transition-all border"
              style={tipo===t.id?{border:'2px solid #1A7A4A',background:'#E8F5EE',color:'#1A7A4A',transform:'scale(1.02)'}:{border:'1px solid #E5E7EB',color:'#4B5563'}}>
              <span className="text-2xl">{t.icon}</span>
              {t.id}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-6 mb-4">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Nivel de Urgencia</h2>
        <div className="grid grid-cols-4 gap-3">
          {URGENCIAS.map((u)=>(
            <button key={u.id} type="button" onClick={()=>setUrgencia(u.id)}
              className="py-3 rounded-lg font-semibold text-sm transition-all"
              style={urgencia===u.id?u.style:{border:'2px solid #E5E7EB',color:'#6B7280',background:'#fff'}}>
              {u.id}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-6 mb-4">
        <h2 className="text-base font-semibold text-gray-900 mb-4">📷 Fotografía</h2>
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 flex flex-col items-center gap-2 cursor-pointer hover:border-green-600 hover:bg-green-50 transition-all">
          <span className="text-4xl text-gray-300">📷</span>
          <p className="text-sm font-medium text-gray-600">Haz clic para subir una foto</p>
          <p className="text-xs text-gray-400">PNG, JPG hasta 10MB</p>
        </div>
      </div>

      <div className="card p-6 mb-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">📄 Descripción</h2>
        <textarea rows={4} className="input-field resize-none" placeholder="Describe el problema con el mayor detalle posible..."
          value={descripcion} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>)=>setDescripcion(e.target.value)} />
      </div>

      <button type="button" className="btn-primary w-full py-3 text-base" onClick={handleEnviar} disabled={sending}>
        {sending?'Enviando...':'Enviar reporte →'}
      </button>
    </div>
  )
}
