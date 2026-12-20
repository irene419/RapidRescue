import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../../api/client'
import { CheckIcon, ClockIcon, FileIcon } from '../../components/icons'
import IncidentsMap from '../../components/IncidentsMap'
import ReportList from '../../components/ReportList'

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${tone}`}>
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [reports, setReports] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/admin/stats'), api.get('/admin/reports')])
      .then(([s, r]) => {
        setStats(s.data)
        setReports(r.data.reports)
      })
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  if (error) return <p className="text-muted">{error}</p>
  if (!stats) return <p className="text-muted">Loading...</p>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Emergency reports</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total reports" value={stats.total} icon={FileIcon} tone="bg-blush-deep text-brand" />
        <StatCard
          label="Under review"
          value={stats.by_status.under_review}
          icon={ClockIcon}
          tone="bg-yellow-100 text-yellow-700"
        />
        <StatCard
          label="Resolved"
          value={stats.by_status.resolved}
          icon={CheckIcon}
          tone="bg-green-100 text-green-700"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-card lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold">Recent reports</h2>
            <Link to="/admin/reports" className="text-sm font-semibold text-brand">
              View all
            </Link>
          </div>
          <ReportList reports={reports.slice(0, 6)} basePath="/admin/reports" showUser />
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <h2 className="mb-3 font-semibold">Incidents map</h2>
          <IncidentsMap reports={reports} className="h-72 rounded-xl" />
        </section>
      </div>
    </div>
  )
}