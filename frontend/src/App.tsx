import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/use-auth'
import { useToast } from './hooks/use-toast'
import Shell from './components/layout/Shell'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ReportarPage from './pages/ReportarPage'
import ReportesPage from './pages/ReportesPage'
import { AlertasPage, EstadisticasPage, HistorialPage, ArquitecturaPage } from './pages/InternalPages'

export default function App() {
  const { user, loading, error, login, register, logout } = useAuth()
  const { toasts, show: showToast } = useToast()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={<LoginPage    onLogin={login}       loading={loading} error={error} />} />
        <Route path="/register" element={<RegisterPage onRegister={register} loading={loading} error={error} />} />

        <Route element={<Shell user={user} onLogout={logout} toasts={toasts} />}>
          <Route path="/dashboard"    element={<DashboardPage />} />
          <Route path="/reportar"     element={<ReportarPage     onToast={showToast} />} />
          <Route path="/reportes"     element={<ReportesPage />} />
          <Route path="/alertas"      element={<AlertasPage />} />
          <Route path="/estadisticas" element={<EstadisticasPage />} />
          <Route path="/historial"    element={<HistorialPage />} />
          <Route path="/arquitectura" element={<ArquitecturaPage />} />
        </Route>

        <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}
