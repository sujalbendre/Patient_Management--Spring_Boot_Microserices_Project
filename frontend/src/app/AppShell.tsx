import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth'

const links = [
  { to: '/hospital/doctors', label: 'Doctors', section: 'Hospital', roles: ['ADMIN', 'STAFF'] },
  { to: '/hospital/nurses', label: 'Nurses', section: 'Hospital', roles: ['ADMIN', 'STAFF'] },
  { to: '/hospital/branches', label: 'Branches', section: 'Hospital', roles: ['ADMIN'] },
  { to: '/hospital/invite-code', label: 'Invite Code', section: 'Hospital', roles: ['ADMIN'] },
  { to: '/patients', label: 'Patients', section: 'Main', roles: ['ADMIN', 'STAFF'] },
  { to: '/notifications', label: 'Notifications', section: 'Main', roles: ['ADMIN', 'STAFF'] },
  { to: '/analytics', label: 'Analytics', section: 'Main', roles: ['ADMIN'] },
]

export function AppShell() {
  const { roles, userName, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const visibleLinks = links.filter((link) => link.roles.some((role) => roles.includes(role)))
  const hospitalLinks = visibleLinks.filter((link) => link.section === 'Hospital')
  const mainLinks = visibleLinks.filter((link) => link.section === 'Main')
  const navClass = ({ isActive }: { isActive: boolean }) => `block rounded-lg px-3 py-2 transition ${isActive ? 'border-l-2 border-primary bg-primary/10 font-medium text-foreground' : 'text-muted hover:bg-surface hover:text-foreground'}`
  return (
    <div className="min-h-screen md:flex">
      <aside className="w-full border-b border-border bg-surface p-4 md:min-h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="block text-lg font-semibold">Hospital Management</Link>
          <button type="button" className="rounded-lg border border-border px-3 py-2 text-sm md:hidden" aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? 'Close menu' : 'Menu'}
          </button>
        </div>
        <p className="my-4 text-sm text-muted">{userName || roles.join(', ')}</p>
        <div id="primary-navigation" className={`${menuOpen ? 'block' : 'hidden'} md:block`}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Hospital</p>
          <nav className="mb-5 flex flex-col gap-1">
            {hospitalLinks.map(({ to, label }) => <NavLink key={to} to={to} className={navClass} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
          </nav>
          <nav className="flex flex-col gap-1">
            {mainLinks.map(({ to, label }) => <NavLink key={to} to={to} className={navClass} end={to === '/patients'} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
          </nav>
          <button
            disabled={signingOut}
            onClick={() => {
              setSigningOut(true)
              void logout().finally(() => setSigningOut(false))
            }}
            className="mt-5 w-full rounded-lg border border-border bg-soft px-3 py-2 text-left transition hover:border-primary disabled:opacity-50"
          >
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8"><Outlet /></main>
    </div>
  )
}
