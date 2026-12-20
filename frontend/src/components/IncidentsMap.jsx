import L from 'leaflet'
import { useEffect } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { CATEGORY_LABELS } from '../lib/categories'
import { pinIcon } from './MapView'

function FitBounds({ reports }) {
  const map = useMap()
  useEffect(() => {
    if (reports.length === 0) return
    const bounds = L.latLngBounds(reports.map((r) => [r.latitude, r.longitude]))
    map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 })
  }, [map, reports])
  return null
}

export default function IncidentsMap({ reports, className = 'h-72' }) {
  return (
    <div className={`isolate overflow-hidden ${className}`}>
      <MapContainer center={[-1.2921, 36.8219]} zoom={11} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds reports={reports} />
        {reports.map((r) => (
          <Marker key={r.reference} position={[r.latitude, r.longitude]} icon={pinIcon}>
            <Popup>
              <strong>{CATEGORY_LABELS[r.category]}</strong>
              <br />
              <Link to={`/admin/reports/${r.reference}`}>{r.reference}</Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}