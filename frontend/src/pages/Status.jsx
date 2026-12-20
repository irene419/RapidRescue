import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getErrorMessage } from '../api/client'
import EmergencyNotice from '../components/EmergencyNotice'
import { CheckIcon, PinIcon } from '../components/icons'
import StatusPill from '../components/StatusPill'
import StatusTimeline from '../components/StatusTimeline'
import { CATEGORIES, CATEGORY_LABELS } from '../lib/categories'
import { formatCoords, formatDateTime } from '../lib/format'
import { STATUS_NOTES } from '../lib/status'

export default function Status() {
  const { reference } = useParams()
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get(`/reports/${reference}`)
      .then((res) => setReport(res.data.report))
      .catch((err) => setError(getErrorMessage(err, 'Could not load this report.')))
  }, [reference])

  if (error) return <p className="py-16 text-center text-muted">{error}</p>
  if (!report) return <p className="py-16 text-center text-muted">Loading...</p>

  const Icon = CATEGORIES.find((c) => c.value === report.category)?.icon

  return (
    <div className="space-y-5">
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand text-white">
          <CheckIcon className="h-8 w-8" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">
          {report.status === 'resolved' ? 'This report is resolved' : 'Your request has been received'}
        </h1>
        <div className="mt-3">
          <StatusPill status={report.status} />
        </div>
        <p className="mx-auto mt-3 max-w-xs text-sm text-muted">{STATUS_NOTES[report.status]}</p>
      </div>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <StatusTimeline status={report.status} />
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blush-deep text-brand">
            {Icon && <Icon className="h-6 w-6" />}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{CATEGORY_LABELS[report.category]}</p>
            <p className="text-sm text-muted">#{report.reference}</p>
          </div>
        </div>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Submitted</dt>
            <dd className="text-right">{formatDateTime(report.created_at)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Last updated</dt>
            <dd className="text-right">{formatDateTime(report.updated_at)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Location</dt>
            <dd className="text-right">
              {report.location_description || formatCoords(report.latitude, report.longitude)}
            </dd>
          </div>
          {report.description && (
            <div>
              <dt className="text-muted">Description</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words">{report.description}</dd>
            </div>
          )}
        </dl>
      </section>

      <Link
        to={`/reports/${report.reference}/map`}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-blush-deep px-6 py-3.5
          text-base font-semibold text-brand hover:bg-line"
      >
        <PinIcon className="h-5 w-5" />
        View location
      </Link>

      <EmergencyNotice />
    </div>
  )
}