import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { FileIcon, GridIcon, LogoutIcon, MenuIcon } from '../components/icons'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/admin', label: 'Dashboard', icon: GridIcon, end: true },
  { to: '/admin/reports', label: 'Emergency Reports', icon: FileIcon },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen bg-blush/50 lg:flex">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="grid h-10 w-10 place-items-center rounded-full hover:bg-blush"
        >
          <MenuIcon />
        </button>
        <Logo />
        <span className="w-10" />
      </header>

      {open && (
        <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-white p-5
          transition-transform lg:static lg:min-h-screen lg:shrink-0 lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="mb-8 hidden lg:block">
          <Logo />
        </div>
        <nav className="flex-1 space-y-1" aria-label="Admin">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                  isActive ? 'bg-brand text-white' : 'text-ink hover:bg-blush'
                }`
              }
            >
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-line pt-4">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="mb-3 truncate text-xs text-muted">{user.email}</p>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ink hover:bg-blush"
          >
            <LogoutIcon />
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}