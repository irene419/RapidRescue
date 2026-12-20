import Button from '../components/Button'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user, logout } = useAuth()
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-5">
      <h1 className="text-2xl font-bold">Hello, {user.name}</h1>
      <div className="w-full max-w-xs">
        <Button variant="outline" onClick={logout}>
          Sign out
        </Button>
      </div>
    </main>
  )
}