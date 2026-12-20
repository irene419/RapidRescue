import Button from '../components/Button'
import EmergencyNotice from '../components/EmergencyNotice'
import { UserIcon } from '../components/icons'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, logout } = useAuth()

  return (
    <>
      <h1 className="text-2xl font-bold">Profile</h1>
      <div className="mt-5 flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-blush-deep text-brand">
          <UserIcon className="h-7 w-7" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted">{user.email}</p>
        </div>
      </div>
      <div className="mt-6">
        <Button variant="outline" onClick={logout}>
          Sign out
        </Button>
      </div>
      <div className="mt-8">
        <EmergencyNotice />
      </div>
    </>
  )
}