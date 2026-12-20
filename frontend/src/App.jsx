import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AdminLayout from './layouts/AdminLayout'
import PublicLayout from './layouts/PublicLayout'
import Dashboard from './pages/admin/Dashboard'
import ReportDetail from './pages/admin/ReportDetail'
import AdminReports from './pages/admin/Reports'
import Home from './pages/Home'
import LocationMap from './pages/LocationMap'
import MyReports from './pages/MyReports'
import Profile from './pages/Profile'
import Report from './pages/Report'
import Status from './pages/Status'
import Welcome from './pages/Welcome'

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-8 text-center text-muted">Loading...</p>
  if (!user) return <Navigate to="/welcome" replace />
  // The server enforces this too. This only keeps non-admins off the screens.
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/welcome" element={<Welcome />} />

      <Route
        element={
          <ProtectedRoute>
            <PublicLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Home />} />
        <Route path="/reports" element={<MyReports />} />
        <Route path="/reports/:reference" element={<Status />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route
        path="/report"
        element={
          <ProtectedRoute>
            <Report />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports/:reference/map"
        element={
          <ProtectedRoute>
            <LocationMap />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="reports/:reference" element={<ReportDetail />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}