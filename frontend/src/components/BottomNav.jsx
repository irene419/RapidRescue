import { NavLink } from 'react-router-dom'
import { FileIcon, HomeIcon, UserIcon } from './icons'

const items = [
  { to: '/', label: 'Home', icon: HomeIcon, end: true },
  { to: '/reports', label: 'My Reports', icon: FileIcon },
  { to: '/profile', label: 'Profile', icon: UserIcon },
]

export default function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-xl">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-1 py-3 text-xs font-medium ${
                  isActive ? 'text-brand' : 'text-muted'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-6 w-6" />
                  {label}
                  {isActive && (
                    <span className="absolute bottom-0 h-0.5 w-10 rounded-full bg-brand" />
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}