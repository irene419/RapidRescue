import { Outlet } from 'react-router-dom'
import BottomNav from '../components/BottomNav'

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-blush">
      <div className="mx-auto w-full max-w-xl px-5 pb-28 pt-8">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  )
}