import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { type User } from '../../lib/api'

const NAV = [
  { path: '/dashboard',    label: 'Dashboard',    icon: '▦' },
  { path: '/reportar',     label: 'Reportar',     icon: '＋' },
  { path: '/reportes',     label: 'Reportes',     icon: '≡' },
  { path: '/alertas',      label: 'Alertas',      icon: '⚠' },
  { path: '/estadisticas', label: 'Estadísticas', icon: '▲' },
  { path: '/historial',    label: 'Historial',    icon: '⏱' },
  { path: '/arquitectura', label: 'Arquitectura', icon: '⬡' },
]

interface Props {
  user: User
  onLogout: () => void
}

export default function Sidebar({ user, onLogout }: Props) {
  const navigate = useNavigate()

  return (
    <aside className="w-60 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col h-screen">
      <div className="px-4 py-5 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
            <path d="M14 3L20 8H17V12L22 16L19 19L14 15L9 19L6 16L11 12V8H8L14 3Z" fill="#1A7A4A" opacity="0.9"/>
            <path d="M6 19L3 22H10L8 19H6Z" fill="#1A7A4A" opacity="0.75"/>
          </svg>
          <span className="font-semibold text-base" style={{color:'#1A7A4A'}}>EcoBogotá</span>
        </div>
      </div>

      <nav className="flex-1 px-2 py-3 overflow-y-auto">
        {NAV.map(({path, label, icon})=>(
          <NavLink key={path} to={path}
            className={({isActive})=>[
              'flex items-center gap-3 px-3 py-2 rounded-lg mb-0.5 text-sm font-medium transition-colors',
              isActive?'nav-item-active':'text-gray-600 hover:bg-gray-50'
            ].join(' ')}>
            <span className="text-base w-5 text-center">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-gray-200">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
            style={{background:'#1A7A4A'}}>
            {user.initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">{user.name}</p>
            <p className="text-xs text-gray-400 capitalize">{user.role}</p>
          </div>
        </div>
        <button type="button" onClick={()=>{ onLogout(); navigate('/login') }}
          className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
          style={{background:'none',border:'none',cursor:'pointer',padding:0}}>
          ← Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
