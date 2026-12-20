import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import EmergencyNotice from '../components/EmergencyNotice'
import { ChevronRightIcon, PinIcon } from '../components/icons'
import SosButton from '../components/SosButton'
import { useAuth } from '../context/AuthContext'
import useGeolocation from '../hooks/useGeolocation'
import { formatCoords } from '../lib/format'

export default function Home() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const { status, coords, error, locate } = useGeolocation()

  const firstName = user.name.split(' ')[0]

  let subtitle = 'Tap to detect where you are'
  if (status === 'locating') subtitle = 'Finding your location...'
  if (status === 'ready') subtitle = formatCoords(coords.lat, coords.lng)
  if (status === 'error') subtitle = error

  return (
    <>
      <h1 className="text-2xl font-bold">Hello, {firstName} 👋</h1>
      <p className="mt-2 text-lg">Are you in an emergency?</p>

      <div className="my-10">
        <SosButton onClick={() => setConfirmOpen(true)} />
      </div>

      <button
        type="button"
        onClick={locate}
        className="flex w-full items-center gap-4 rounded-2xl border border-line bg-white p-4 text-left shadow-card"
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blush-deep text-brand">
          <PinIcon className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Current location</span>
          <span className="block truncate text-sm text-muted">{subtitle}</span>
        </span>
        <ChevronRightIcon className="h-5 w-5 text-muted" />
      </button>

      <div className="mt-6">
        <EmergencyNotice />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Report an emergency?"
        onCancel={() => setConfirmOpen(false)}
      >
        <p className="mt-2 text-sm text-muted">
          RapidRescue records your report for review. It does not call emergency services.
          If you are in immediate danger, call 999 or 112 first.
        </p>
        <div className="mt-6 space-y-3">
          <Button onClick={() => navigate('/report')}>Yes, continue</Button>
          <a
            href="tel:112"
            className="block w-full rounded-full border border-brand bg-white px-6 py-3.5 text-center
              text-base font-semibold text-brand hover:bg-blush"
          >
            Call 112 now
          </a>
          <Button variant="soft" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
        </div>
      </ConfirmDialog>
    </>
  )
}