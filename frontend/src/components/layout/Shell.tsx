import { Outlet, useLocation, Navigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import { type User } from '../../lib/api'
import { type Toast } from '../../hooks/use-toast'

interface Props {
  user: User | null
  onLogout: () => void
  toasts: Toast[]
}

export default function Shell({ user, onLogout, toasts }: Props) {
  const location = useLocation()

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar user={user} onLogout={onLogout} />

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Toast container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-lg transition-all ${
              t.type === 'success' ? 'bg-[#1A7A4A]' : t.type === 'error' ? 'bg-red-600' : 'bg-blue-600'
            }`}
          >
            {t.type === 'success' ? '✓' : t.type === 'error' ? '✗' : 'ℹ'} {t.message}
          </div>
        ))}
      </div>
    </div>
  )
}
