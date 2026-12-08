import { Component, useEffect, useRef } from 'react';
import { loadGoogleMaps, mountGoogleMap } from './googleMaps';

class MapBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.fail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function GoogleMapCanvas(props) {
  return <MapBoundary fail={props.fail}><MapCanvas {...props} /></MapBoundary>;
}

function MapCanvas({ locations, apiKey, mapId, select, selected, ready, fail, fitRequest }) {
  const host = useRef(null);
  const callbacks = useRef({ select, selected, ready, fail, locations });
  const map = useRef(null);
  useEffect(() => { callbacks.current = { select, selected, ready, fail, locations }; }, [select, selected, ready, fail, locations]);
  useEffect(() => {
    try { map.current?.update(locations); map.current?.highlight(selected); }
    catch { map.current = null; callbacks.current.fail(); }
  }, [locations, selected]);
  useEffect(() => { if (fitRequest) map.current?.fit(); }, [fitRequest]);
  useEffect(() => {
    let disposed = false;
    let mounted;
    const authFailure = () => callbacks.current.fail();
    window.addEventListener('fitline-maps-error', authFailure);
    loadGoogleMaps(apiKey).then(maps => {
      if (disposed) return;
      mounted = mountGoogleMap(host.current, maps, callbacks.current.locations, mapId, id => callbacks.current.select(id));
      map.current = mounted;
      mounted.highlight(callbacks.current.selected);
      callbacks.current.ready();
    }).catch(() => { if (!disposed) callbacks.current.fail(); });
    return () => { disposed = true; map.current = null; window.removeEventListener('fitline-maps-error', authFailure); mounted?.destroy(); };
  }, [apiKey, mapId]);
  return <div ref={host} aria-label="Harta sălilor Google Maps" style={{ width: '100%', height: '100%', minWidth: 0 }} />;
}
