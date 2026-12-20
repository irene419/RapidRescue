import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../../api/client'
import ReportList from '../../components/ReportList'
import { STATUSES, STATUS_LABELS } from '../../lib/status'

export default function Reports() {
  const [status, setStatus] = useState('')
  const [reports, setReports] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/admin/reports', { params: status ? { status } : {} })
      .then((res) => setReports(res.data.reports))
      .catch((err) => setError(getErrorMessage(err)))
  }, [status])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Emergency Reports</h1>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-full border border-line bg-white px-4 py-2 text-sm outline-none focus:border-brand"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-line bg-white p-3 shadow-card sm:p-5">
        {error && <p className="py-8 text-center text-sm text-muted">{error}</p>}
        {!error && !reports && <p className="py-8 text-center text-sm text-muted">Loading...</p>}
        {reports && (
          <ReportList reports={reports} basePath="/admin/reports" showUser empty="No reports found." />
        )}
      </div>
    </div>
  )
}