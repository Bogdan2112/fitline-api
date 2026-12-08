export const chisinauCenter = { lat: 47.0245, lng: 28.8323 };

export function mapLocations(locations) {
  return locations.filter(gym => typeof gym.latitude === 'number' && Number.isFinite(gym.latitude) && Math.abs(gym.latitude) <= 90
    && typeof gym.longitude === 'number' && Number.isFinite(gym.longitude) && Math.abs(gym.longitude) <= 180);
}

export function mountGoogleMap(host, maps, locations, mapId, select) {
  const center = { lat: 47.0245, lng: 28.8323 };
  const map = new maps.Map(host, {
    center, zoom: 12, mapId, disableDefaultUI: true, zoomControl: true,
    mapTypeControl: false, streetViewControl: false, fullscreenControl: false,
    cameraControl: false, clickableIcons: false, gestureHandling: 'cooperative',
    keyboardShortcuts: true, tilt: 0,
  });
  let currentLocations = [];
  const markers = new Map();
  let initialFit = false;
  const fit = () => {
    if (!currentLocations.length) {
      map.setCenter(center);
      map.setZoom(12);
    } else if (currentLocations.every(gym => gym.latitude === currentLocations[0].latitude && gym.longitude === currentLocations[0].longitude)) {
      map.setCenter({ lat: currentLocations[0].latitude, lng: currentLocations[0].longitude });
      map.setZoom(14);
    } else {
      const bounds = new maps.LatLngBounds();
      currentLocations.forEach(gym => bounds.extend({ lat: gym.latitude, lng: gym.longitude }));
      map.fitBounds(bounds, 48);
    }
  };
  const update = nextLocations => {
    currentLocations = nextLocations;
    const ids = new Set(nextLocations.map(gym => gym.id));
    for (const [id, item] of markers) {
      if (!ids.has(id)) {
        item.listener.remove();
        item.marker.map = null;
        markers.delete(id);
      }
    }
    nextLocations.forEach(gym => {
      const position = { lat: gym.latitude, lng: gym.longitude };
      const existing = markers.get(gym.id);
      if (existing) {
        existing.marker.position = position;
        existing.marker.title = gym.name;
        return;
      }
      const pin = new maps.marker.PinElement({ background: '#166534', borderColor: '#ffffff', glyphColor: '#ffffff' });
      const marker = new maps.marker.AdvancedMarkerElement({ map, position, title: gym.name });
      marker.append(pin);
      const listener = marker.addListener('click', () => select(gym.id));
      markers.set(gym.id, { marker, listener, pin, id: gym.id });
    });
    if (!initialFit && nextLocations.length) {
      fit();
      initialFit = true;
    }
  };
  update(locations);
  return { fit, update, highlight: id => markers.forEach(item => {
    item.pin.background = item.id === id ? '#14532d' : '#166534';
    item.pin.scale = item.id === id ? 1.25 : 1;
    item.marker.zIndex = item.id === id ? 10 : 0;
  }), destroy: () => {
    markers.forEach(({ marker, listener }) => { listener.remove(); marker.map = null; });
    markers.clear();
    maps.event.clearInstanceListeners(map);
  } };
}

let loading;
export function loadGoogleMaps(apiKey) {
  if (window.google?.maps?.marker) return Promise.resolve(window.google.maps);
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const fail = () => { clearTimeout(timer); script.remove(); loading = null; reject(new Error('Google Maps unavailable')); };
    const timer = setTimeout(fail, 20000);
    window.gm_authFailure = () => { window.dispatchEvent(new Event('fitline-maps-error')); fail(); };
    window.fitlineGoogleMapsReady = () => {
      clearTimeout(timer);
      resolve(window.google.maps);
    };
    const query = new URLSearchParams({ key: apiKey, v: 'quarterly', loading: 'async', libraries: 'marker', language: 'ro', region: 'MD', callback: 'fitlineGoogleMapsReady' });
    script.src = `https://maps.googleapis.com/maps/api/js?${query}`;
    script.async = true;
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return loading;
}
