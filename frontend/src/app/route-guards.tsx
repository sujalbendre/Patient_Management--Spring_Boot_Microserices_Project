import type { ReactNode } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { defaultAppPath, useAuth } from '../auth'

export function AccessRoute({ children }: { children?: ReactNode }) {
  const { accessToken, roles } = useAuth()
  if (!accessToken) return <Navigate to="/login" replace />
  if (roles.length === 0) return <Navigate to="/get-started" replace />
  return children ? <>{children}</> : <Outlet />
}

export function AdminRoute({ children }: { children?: ReactNode }) {
  const { roles } = useAuth()
  if (!roles.includes('ADMIN')) return <Navigate to="/patients" replace />
  return children ? <>{children}</> : <Outlet />
}

export function PublicOnlyRoute() {
  const { accessToken, authReady, roles } = useAuth()
  if (!authReady) return null
  if (accessToken) return <Navigate to={defaultAppPath(roles)} replace />
  return <Outlet />
}

export function HomeRoute() {
  const { accessToken, authReady, roles } = useAuth()
  if (!authReady) return null
  if (!accessToken) return <Navigate to="/login" replace />
  return <Navigate to={defaultAppPath(roles)} replace />
}
