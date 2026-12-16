import { Navigate, Outlet, useLocation } from 'react-router'
import Box from '@mui/joy/Box'
import CircularProgress from '@mui/joy/CircularProgress'
import { useAuth } from '../providers/AuthProvider.jsx'

export default function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Box sx={{ minHeight: '50vh', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>
  if (!user) return <Navigate to="/auth/sign-in" replace state={{ from: location }} />
  return <Outlet />
}
