import { Navigate, Outlet, useLocation } from 'react-router'
import { Box, CircularProgress } from '../components/atoms/index.jsx'
import useAuth from '../hooks/useAuth.js'

export default function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Box sx={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>
  if (!user) return <Navigate to="/auth/login" replace state={{ from: location }} />
  return <Outlet />
}
