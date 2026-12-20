import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getErrorMessage } from '../../api/client'
import Button from '../../components/Button'
import MapView from '../../components/MapView'
import StatusPill from '../../components/StatusPill'
import StatusTimeline from '../../components/StatusTimeline'
import { CATEGORY_LABELS } from '../../lib/categories'
import { formatCoords, formatDateTime } from '../../lib/format'
import { NEXT_STATUSES, STATUS_LABELS } from '../../lib/status'

export default function ReportDetail() {
  const { reference } = useParams()
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api
      .get(`/admin/reports/${reference}`)
      .then((res) => setReport(res.data.report))
      .catch((err) => setError(getErrorMessage(err, 'Could not load this report.')))
  }, [reference])

  async function changeStatus(status) {
    setError('')
    setSaving(true)
    try {
      const res = await api.patch(`/admin/reports/${reference}/status`, { status })
      setReport(res.data.report)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (!report) return <p className="text-muted">{error || 'Loading...'}</p>

  const next = NEXT_STATUSES[report.status]

  return (
    <div className="space-y-6">
      <Link to="/admin/reports" className="text-sm font-semibold text-brand">
        &larr; All reports
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{CATEGORY_LABELS[report.category]}</h1>
          <p className="text-sm text-muted">#{report.reference}</p>
        </div>
        <StatusPill status={report.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-card">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-muted">Reported by</dt>
              <dd className="break-words">
                {report.user.name} ({report.user.email})
              </dd>
            </div>
            <div>
              <dt className="text-muted">Submitted</dt>
              <dd>{formatDateTime(report.created_at)}</dd>
            </div>
            <div>
              <dt className="text-muted">Location</dt>
              <dd>
                {report.location_description && <span>{report.location_description}, </span>}
                {formatCoords(report.latitude, report.longitude)}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Description</dt>
              <dd className="whitespace-pre-wrap break-words">
                {report.description || 'No description provided.'}
              </dd>
            </div>
          </dl>

          <div className="border-t border-line pt-4">
            <StatusTimeline status={report.status} />
          </div>
        </section>

        <section className="space-y-4">
          <MapView
            readOnly
            position={{ lat: report.latitude, lng: report.longitude }}
            className="h-72 rounded-2xl border border-line"
          />

          <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <h2 className="mb-3 font-semibold">Update status</h2>
            {error && (
              <p role="alert" className="mb-3 rounded-xl bg-blush-deep px-4 py-3 text-sm text-brand-dark">
                {error}
              </p>
            )}
            {next.length === 0 ? (
              <p className="text-sm text-muted">This report is resolved. No further changes.</p>
            ) : (
              <div className="space-y-3">
                {next.map((s, i) => (
                  <Button
                    key={s}
                    variant={i === 0 ? 'primary' : 'outline'}
                    loading={saving}
                    onClick={() => changeStatus(s)}
                  >
                    Mark as {STATUS_LABELS[s].toLowerCase()}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}