import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { getErrorMessage } from '../api/client'
import Button from '../components/Button'
import EmergencyNotice from '../components/EmergencyNotice'
import Field from '../components/Field'
import { ChevronRightIcon, PinIcon } from '../components/icons'
import MapView from '../components/MapView'
import PageHeader from '../components/PageHeader'
import useGeolocation from '../hooks/useGeolocation'
import { CATEGORIES } from '../lib/categories'
import { formatCoords } from '../lib/format'

export default function Report() {
  const navigate = useNavigate()
  const { status, coords, error: geoError, locate } = useGeolocation()
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [locationNote, setLocationNote] = useState('')
  const [picked, setPicked] = useState(null) // position set by hand on the map
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Ask for the location as soon as the report page opens
  useEffect(() => {
    locate()
  }, [locate])

  // A manually placed pin wins over the detected position
  const position = picked ?? coords

  function useMyLocation() {
    setPicked(null)
    locate()
  }

  let subtitle = 'Tap to detect where you are'
  if (picked) subtitle = `Pin set on map: ${formatCoords(picked.lat, picked.lng)}`
  else if (status === 'locating') subtitle = 'Finding your location...'
  else if (status === 'ready') subtitle = formatCoords(coords.lat, coords.lng)
  else if (status === 'error') subtitle = geoError

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!category) return setError('Please select the type of emergency.')
    if (!position) return setError('Please set your location. Tap the map to place the pin.')

    setSubmitting(true)
    try {
      const res = await api.post('/reports', {
        category,
        description,
        location_description: locationNote,
        latitude: Number(position.lat.toFixed(6)),
        longitude: Number(position.lng.toFixed(6)),
      })
      navigate(`/reports/${res.data.report.reference}`, { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <PageHeader title="Report an emergency" />
      <form onSubmit={handleSubmit} className="mx-auto w-full max-w-xl space-y-6 px-5 pb-10 pt-6">
        <section>
          <h2 className="mb-3 text-sm font-medium">Select the type of emergency:</h2>
          <div className="grid grid-cols-6 gap-3">
            {CATEGORIES.map(({ value, label, icon: Icon }, i) => {
              const selected = category === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(value)}
                  className={`${i < 3 ? 'col-span-2' : 'col-span-3'} flex flex-col items-center gap-2
                    rounded-2xl border py-4 text-sm transition-colors ${
                      selected
                        ? 'border-brand bg-blush text-brand shadow-card'
                        : 'border-line bg-white text-ink hover:bg-blush'
                    }`}
                >
                  <Icon className="h-7 w-7 text-brand" />
                  {label}
                </button>
              )
            })}
          </div>
        </section>

        <section>
          <label htmlFor="description" className="mb-2 block text-sm font-medium">
            Add a description (optional)
          </label>
          <textarea
            id="description"
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell us what happened..."
            className="w-full resize-none rounded-xl border border-line bg-white px-4 py-3 text-base
              outline-none placeholder:text-muted/70 focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          <p className="mt-1 text-right text-xs text-muted">{description.length}/1000</p>
        </section>

        <section className="space-y-3">
          <button
            type="button"
            onClick={useMyLocation}
            className="flex w-full items-center gap-4 rounded-2xl border border-line bg-white p-4 text-left shadow-card"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blush-deep text-brand">
              <PinIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">Use my current location</span>
              <span className="block truncate text-sm text-muted">{subtitle}</span>
            </span>
            <ChevronRightIcon className="h-5 w-5 text-muted" />
          </button>

          <MapView
            position={position}
            onChange={setPicked}
            className="h-60 rounded-2xl border border-line sm:h-72"
          />
          <p className="text-xs text-muted">
            Wrong spot? Tap the map or drag the pin to correct it.
          </p>

          <Field
            label="Location details (optional), e.g. near Westgate Mall"
            value={locationNote}
            maxLength={255}
            onChange={(e) => setLocationNote(e.target.value)}
            icon={<PinIcon />}
          />
        </section>

        {error && (
          <p role="alert" className="rounded-xl bg-blush-deep px-4 py-3 text-sm text-brand-dark">
            {error}
          </p>
        )}

        <Button type="submit" loading={submitting}>
          Submit report
        </Button>
        <EmergencyNotice />
      </form>
    </div>
  )
}