import { Link } from 'react-router-dom'
import { CATEGORIES, CATEGORY_LABELS } from '../lib/categories'
import { formatCoords, timeAgo } from '../lib/format'
import StatusPill from './StatusPill'

export default function ReportList({ reports, basePath, showUser = false, empty = 'No reports yet.' }) {
  if (reports.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">{empty}</p>
  }

  return (
    <ul className="divide-y divide-line">
      {reports.map((r) => {
        const Icon = CATEGORIES.find((c) => c.value === r.category)?.icon
        return (
          <li key={r.reference}>
            <Link
              to={`${basePath}/${r.reference}`}
              className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-blush/60"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blush-deep text-brand">
                {Icon && <Icon className="h-5 w-5" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">
                  {CATEGORY_LABELS[r.category]}
                </span>
                <span className="block truncate text-xs text-muted">
                  {showUser && `${r.user.name} · `}
                  {r.location_description || formatCoords(r.latitude, r.longitude)}
                </span>
                <span className="block text-xs text-muted">
                  {r.reference} · {timeAgo(r.created_at)}
                </span>
              </span>
              <StatusPill status={r.status} />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}