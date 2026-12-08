import assert from 'node:assert/strict';
import test from 'node:test';
import { mapLocations, mountGoogleMap } from './googleMaps.js';

function googleMapsDouble() {
  const state = { markers: [], listeners: [], positions: [], fits: [] };
  const maps = {
    Map: class {
      constructor(host, options) { state.options = options; state.center = options.center; state.zoom = options.zoom; state.instances = (state.instances || 0) + 1; }
      setCenter(center) { state.center = center; }
      setZoom(zoom) { state.zoom = zoom; }
      fitBounds(bounds, padding) { state.fits.push({ positions: [...bounds.positions], padding }); }
    },
    LatLngBounds: class { positions = []; extend(position) { this.positions.push(position); } },
    marker: {
      PinElement: class {},
      AdvancedMarkerElement: class {
        constructor(options) { Object.assign(this, options); state.markers.push(this); }
        append() {}
        addListener(event, callback) {
          state.listeners.push(callback);
          return { remove() { state.removed = (state.removed || 0) + 1; } };
        }
      },
    },
    event: { clearInstanceListeners() { state.cleared = true; } },
  };
  return { state, maps };
}

test('only finite coordinates in valid geographic ranges become map markers', () => {
  const valid = { id: 1, latitude: 47.02, longitude: 28.83 };
  assert.deepEqual(mapLocations([valid, { latitude: null, longitude: 28 }, { latitude: 47, longitude: undefined },
    { latitude: NaN, longitude: 28 }, { latitude: 91, longitude: 28 }, { latitude: 47, longitude: -181 }]), [valid]);
});

test('all gyms fit within the map and a marker selects the correct gym', () => {
  const { maps, state } = googleMapsDouble();
  const gyms = [{ id: 12, name: 'Botanica', latitude: 46.99, longitude: 28.86 }, { id: 24, name: 'Centru', latitude: 47.02, longitude: 28.83 }];
  let selected;
  const mounted = mountGoogleMap({}, maps, gyms, 'demo', id => { selected = id; });

  assert.deepEqual(state.fits[0].positions, [{ lat: 46.99, lng: 28.86 }, { lat: 47.02, lng: 28.83 }]);
  assert.equal(state.options.streetViewControl, false);
  state.listeners[1]();
  assert.equal(selected, 24);
  mounted.highlight(24);
  assert.equal(state.markers[1].zIndex, 10);
  assert.equal(state.markers[0].zIndex, 0);
  mounted.highlight(null);
  assert.equal(state.markers[1].zIndex, 0);
  mounted.destroy();
  assert.equal(state.markers.every(marker => marker.map === null), true);
  assert.equal(state.removed, 2);
});

test('empty results center on Chisinau and a single gym uses a useful local zoom', () => {
  const empty = googleMapsDouble();
  mountGoogleMap({}, empty.maps, [], 'demo', () => {});
  assert.deepEqual(empty.state.center, { lat: 47.0245, lng: 28.8323 });
  assert.equal(empty.state.zoom, 12);

  const single = googleMapsDouble();
  mountGoogleMap({}, single.maps, [{ id: 1, name: 'Sala', latitude: 47.05, longitude: 28.85 }], 'demo', () => {});
  assert.deepEqual(single.state.center, { lat: 47.05, lng: 28.85 });
  assert.equal(single.state.zoom, 14);
  assert.equal(single.state.fits.length, 0);
});

test('updating results reuses the map and existing markers while preserving the camera', () => {
  const { maps, state } = googleMapsDouble();
  const first = { id: 1, name: 'Sala A', latitude: 47.02, longitude: 28.83 };
  const second = { id: 2, name: 'Sala B', latitude: 47.05, longitude: 28.85 };
  const mounted = mountGoogleMap({}, maps, [], 'demo', () => {});
  mounted.update([first, second]);
  const marker = state.markers[0];
  state.center = { lat: 47.1, lng: 28.9 };
  state.zoom = 16;
  mounted.update([{ ...first, name: 'Sala A actualizată' }]);

  assert.equal(state.instances, 1);
  assert.equal(state.markers.length, 2);
  assert.equal(state.markers[0], marker);
  assert.equal(marker.title, 'Sala A actualizată');
  assert.equal(state.markers[1].map, null);
  assert.equal(state.fits.length, 1);
  assert.deepEqual(state.center, { lat: 47.1, lng: 28.9 });
  assert.equal(state.zoom, 16);
  mounted.update([]);
  assert.deepEqual(state.center, { lat: 47.1, lng: 28.9 });
  mounted.fit();
  assert.deepEqual(state.center, { lat: 47.0245, lng: 28.8323 });
  assert.equal(state.zoom, 12);
});
