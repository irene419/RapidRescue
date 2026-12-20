import L from 'leaflet'
import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'

// Default view is Nairobi until we have a real position
const DEFAULT_CENTER = { lat: -1.2921, lng: 36.8219 }

// A custom red pin, so we don't depend on Leaflet's default image files
const pinIcon = L.divIcon({
  className: '',
  html: `<svg width="36" height="44" viewBox="0 0 36 44" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 43C18 43 33 28 33 16A15 15 0 0 0 3 16c0 12 15 27 15 27Z" fill="#ef4444" stroke="#fff" stroke-width="2"/>
    <circle cx="18" cy="16" r="6" fill="#fff"/>
  </svg>`,
  iconSize: [36, 44],
  iconAnchor: [18, 44],
})

function Recenter({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position) map.flyTo(position, Math.max(map.getZoom(), 15))
  }, [map, position])
  return null
}

function ClickToPlace({ onChange }) {
  useMapEvents({
    click(e) {
      onChange({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

export default function MapView({ position, onChange, readOnly = false, className = 'h-64' }) {
  return (
    <div className={`isolate overflow-hidden ${className}`}>
      <MapContainer
        center={position ?? DEFAULT_CENTER}
        zoom={position ? 15 : 12}
        scrollWheelZoom={readOnly}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter position={position} />
        {!readOnly && <ClickToPlace onChange={onChange} />}
        {position && (
          <Marker
            position={position}
            icon={pinIcon}
            draggable={!readOnly}
            eventHandlers={{
              dragend(e) {
                const { lat, lng } = e.target.getLatLng()
                onChange?.({ lat, lng })
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  )
}