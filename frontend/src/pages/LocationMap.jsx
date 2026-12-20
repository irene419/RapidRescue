import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api, { getErrorMessage } from '../api/client'
import Button from '../components/Button'
import { PinIcon } from '../components/icons'
import MapView from '../components/MapView'
import PageHeader from '../components/PageHeader'
import { formatCoords } from '../lib/format'

export default function LocationMap() {
  const { reference } = useParams()
  const navigate = useNavigate()
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get(`/reports/${reference}`)
      .then((res) => setReport(res.data.report))
      .catch((err) => setError(getErrorMessage(err, 'Could not load this report.')))
  }, [reference])

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PageHeader title="Your Location" />

      {error && <p className="p-8 text-center text-muted">{error}</p>}
      {!error && !report && <p className="p-8 text-center text-muted">Loading...</p>}

      {report && (
        <>
          <div className="relative min-h-80 flex-1">
            <MapView
              readOnly
              position={{ lat: report.latitude, lng: report.longitude }}
              className="absolute inset-0"
            />
          </div>

          <div className="mx-auto w-full max-w-xl space-y-4 px-5 py-5">
            <div className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blush-deep text-brand">
                <PinIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">Reported location</p>
                {report.location_description && (
                  <p className="text-sm">{report.location_description}</p>
                )}
                <p className="text-sm text-muted">
                  {formatCoords(report.latitude, report.longitude)}
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate(`/reports/${reference}`)}>
              Back to report
            </Button>
          </div>
        </>
      )}
    </div>
  )
}