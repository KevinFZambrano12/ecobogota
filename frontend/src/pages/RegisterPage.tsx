import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { type RegisterPayload } from '../lib/api'

const LOCALIDADES = ['Usaquén','Chapinero','Santa Fe','San Cristóbal','Usme','Tunjuelito','Bosa','Kennedy','Fontibón','Engativá','Suba','Barrios Unidos','Teusaquillo','Los Mártires','Antonio Nariño','Puente Aranda','La Candelaria','Rafael Uribe Uribe','Ciudad Bolívar','Sumapaz']
const ROLES = [{id:'ciudadano',label:'Ciudadano',icon:'👤'},{id:'autoridad',label:'Autoridad',icon:'🛡'},{id:'empresa',label:'Empresa',icon:'🏢'}]

interface Props {
  onRegister: (data: RegisterPayload) => Promise<boolean>
  loading: boolean
  error: string | null
}

export default function RegisterPage({ onRegister, loading, error }: Props) {
  const navigate = useNavigate()
  const [role, setRole]           = useState('ciudadano')
  const [name, setName]           = useState('')
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [cedula, setCedula]       = useState('')
  const [localidad, setLocalidad] = useState('')

  const handleSubmit = async () => {
    const ok = await onRegister({ name: name||'Usuario Demo', email: email||'demo@ecobogota.co', password: password||'demo1234', role, localidad, cedula })
    if (ok) navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <div className="card w-full max-w-md rounded-2xl" style={{padding:'40px'}}>
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-3">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
              <path d="M14 3L20 8H17V12L22 16L19 19L14 15L9 19L6 16L11 12V8H8L14 3Z" fill="#1A7A4A" opacity="0.9"/>
            </svg>
            <span className="text-lg font-semibold" style={{color:'#1A7A4A'}}>EcoBogotá</span>
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Únete a la red ciudadana</h1>
          <p className="text-sm text-gray-500 mt-1">Regístrate y empieza a reportar</p>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-5">
          {ROLES.map((r)=>(
            <button key={r.id} type="button" onClick={()=>setRole(r.id)}
              className="p-2 rounded-xl flex flex-col items-center gap-1 text-xs font-medium transition-all border"
              style={role===r.id?{border:'2px solid #1A7A4A',background:'#E8F5EE',color:'#1A7A4A'}:{border:'1px solid #E5E7EB',color:'#6B7280'}}>
              <span>{r.icon}</span>{r.label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo</label>
            <input className="input-field" placeholder="Juan Pérez" value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setName(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Correo electrónico</label>
            <input type="email" className="input-field" placeholder="tu@correo.com" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
            <input type="password" className="input-field" placeholder="••••••••" value={password} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setPassword(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cédula</label>
              <input className="input-field" placeholder="1234567890" value={cedula} onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setCedula(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Localidad</label>
              <select className="input-field" value={localidad} onChange={(e: React.ChangeEvent<HTMLSelectElement>)=>setLocalidad(e.target.value)}>
                <option value="">Seleccionar...</option>
                {LOCALIDADES.map((l)=><option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

          <button type="button" className="btn-primary w-full" onClick={handleSubmit} disabled={loading}>
            {loading?'Creando cuenta...':'Crear cuenta →'}
          </button>
          <p className="text-center text-sm text-gray-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-medium hover:underline" style={{color:'#1A7A4A'}}>Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
