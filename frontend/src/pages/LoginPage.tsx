import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

type Role = 'ciudadano' | 'autoridad' | 'empresa'

const ROLES = [
  { id: 'ciudadano' as Role, label: 'Ciudadano',              icon: '👤' },
  { id: 'autoridad' as Role, label: 'Autoridad Ambiental',    icon: '🛡' },
  { id: 'empresa'   as Role, label: 'Empresa Recolección',    icon: '🏢' },
]

interface Props {
  onLogin: (email: string, password: string) => Promise<boolean>
  loading: boolean
  error: string | null
}

export default function LoginPage({ onLogin, loading, error }: Props) {
  const navigate = useNavigate()
  const [role, setRole]         = useState<Role>('ciudadano')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async () => {
    const ok = await onLogin(email || 'demo@ecobogota.co', password || 'demo1234')
    if (ok) navigate('/dashboard')
  }

  return (
    <div className="flex h-screen">
      <div className="w-1/2 p-12 flex flex-col gap-8 text-white" style={{background:'#1A7A4A'}}>
        <div className="flex items-center gap-3">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M14 3L20 8H17V12L22 16L19 19L14 15L9 19L6 16L11 12V8H8L14 3Z" fill="white" opacity="0.9"/>
            <path d="M6 19L3 22H10L8 19H6Z" fill="white" opacity="0.75"/>
            <path d="M22 19L19 22H25L24 19H22Z" fill="white" opacity="0.75"/>
          </svg>
          <span className="text-xl font-semibold">EcoBogotá</span>
        </div>
        <p className="text-xl font-medium leading-relaxed" style={{opacity:0.9}}>"Una ciudad más limpia empieza con un reporte."</p>
        <div className="flex flex-col gap-4 mt-2">
          {[{num:'20',txt:'Localidades',sub:'Cobertura total'},{num:'1.2k',txt:'Reportes/mes',sub:'Ciudadanos activos'},{num:'92%',txt:'Resueltos',sub:'Tasa de éxito'}].map((s)=>(
            <div key={s.num} className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0" style={{background:'rgba(255,255,255,0.15)'}}>{s.num}</div>
              <div><p className="font-semibold">{s.txt}</p><p className="text-sm" style={{opacity:0.75}}>{s.sub}</p></div>
            </div>
          ))}
        </div>
      </div>

      <div className="w-1/2 bg-white flex items-center justify-center p-12">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">Inicia sesión</h1>
          <p className="text-sm text-gray-500 mb-6">Selecciona tu rol</p>
          <div className="grid grid-cols-3 gap-2 mb-6">
            {ROLES.map((r)=>(
              <button key={r.id} type="button" onClick={()=>setRole(r.id)}
                className="p-3 rounded-xl flex flex-col items-center gap-1 text-xs font-medium transition-all border"
                style={role===r.id?{border:'2px solid #1A7A4A',background:'#E8F5EE',color:'#1A7A4A'}:{border:'1px solid #E5E7EB',color:'#6B7280'}}>
                <span className="text-xl">{r.icon}</span>
                <span className="text-center leading-tight">{r.label}</span>
              </button>
            ))}
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correo electrónico</label>
              <input type="email" className="input-field" placeholder="tu@correo.com" value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
              <input type="password" className="input-field" placeholder="••••••••" value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>)=>setPassword(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>)=>{ if(e.key==='Enter') handleSubmit() }} />
            </div>
            {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <button type="button" className="btn-primary w-full" onClick={handleSubmit} disabled={loading}>
              {loading?'Ingresando...':'Iniciar sesión →'}
            </button>
            <p className="text-center text-sm text-gray-500">
              ¿No tienes cuenta?{' '}
              <Link to="/register" className="font-medium hover:underline" style={{color:'#1A7A4A'}}>Regístrate aquí</Link>
            </p>
            <p className="text-center text-xs text-gray-400">Demo: cualquier email/contraseña funciona</p>
          </div>
        </div>
      </div>
    </div>
  )
}
