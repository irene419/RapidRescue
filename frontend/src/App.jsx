import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import PublicLayout from './layouts/PublicLayout'
import Home from './pages/Home'
import LocationMap from './pages/LocationMap'
import Report from './pages/Report'
import Welcome from './pages/Welcome'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="p-8 text-center text-muted">Loading...</p>
  if (!user) return <Navigate to="/welcome" replace />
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

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}