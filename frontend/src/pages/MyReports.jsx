import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../api/client'
import ReportList from '../components/ReportList'

export default function MyReports() {
  const [reports, setReports] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/reports')
      .then((res) => setReports(res.data.reports))
      .catch((err) => setError(getErrorMessage(err)))
  }, [])

  return (
    <>
      <h1 className="text-2xl font-bold">My Reports</h1>
      <div className="mt-5 rounded-2xl border border-line bg-white p-3 shadow-card">
        {error && <p className="py-8 text-center text-sm text-muted">{error}</p>}
        {!error && !reports && <p className="py-8 text-center text-sm text-muted">Loading...</p>}
        {reports && (
          <ReportList
            reports={reports}
            basePath="/reports"
            empty="You have not submitted any reports yet."
          />
        )}
      </div>
      {reports?.length === 0 && (
        <Link to="/" className="mt-4 block text-center text-sm font-semibold text-brand">
          Go to Home
        </Link>
      )}
    </>
  )
}