import { useCallback, useState } from 'react'

function messageFor(err) {
  if (err.code === 1) return 'Location permission was denied. Tap the map to set it manually.'
  if (err.code === 2) return 'Your location is unavailable. Tap the map to set it manually.'
  if (err.code === 3) return 'Finding your location took too long. Try again or tap the map.'
  return 'Could not get your location.'
}

export default function useGeolocation() {
  const [state, setState] = useState({ status: 'idle', coords: null, error: '' })

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState({ status: 'error', coords: null, error: 'Your browser does not support location.' })
      return
    }
    setState((s) => ({ ...s, status: 'locating', error: '' }))
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setState({
          status: 'ready',
          coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          error: '',
        }),
      (err) => setState({ status: 'error', coords: null, error: messageFor(err) }),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 },
    )
  }, [])

  return { ...state, locate }
}