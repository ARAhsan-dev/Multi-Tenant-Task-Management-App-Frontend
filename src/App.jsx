import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import AppLayout from '@/components/layout/AppLayout'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import Spinner from '@/components/ui/Spinner'
import Trash from '@/pages/Trash'
import Users from '@/pages/Users'
import EditUser from '@/pages/EditUser'

// ── Protected route wrapper ───────────────────────────
function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center
                      justify-center bg-bg-base">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-primary/15
                          flex items-center justify-center
                          shadow-glow border border-primary/20
                          animate-pulse-glow">
            <svg className="w-5 h-5 text-primary"
                 viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" strokeWidth={2}>
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0
                       01-2-2V5a2 2 0 012-2h11"
                    strokeLinecap="round"/>
            </svg>
          </div>
          <Spinner size="lg" className="text-primary" />
          <p className="text-sm text-text-muted animate-pulse">
            Loading TaskFlow...
          </p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

// ── Public route wrapper ──────────────────────────────
// Redirects to dashboard if already logged in
function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) return null

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default function App() {
  return (
    <Routes>
      {/* ── Public routes ── */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* ── Protected routes ── */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="trash"     element={<Trash />} />
        <Route path="users"     element={<Users />} />
        <Route path="users/:id/edit" element={<EditUser />} />
      </Route>

      {/* ── Catch all ── */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}