import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Linking, Modal, PanResponder, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, Copy } from './ui';

const tileSize = 256;
const minZoom = 9;
const maxZoom = 18;
const tileUrl = 'https://tile.openstreetmap.org';
const tileHeaders = Platform.OS === 'web' ? undefined : { 'User-Agent': 'Fitline/1.0 (+https://github.com/Bogdan2112/fitline-api)' };

function project(latitude, longitude) {
  const radians = Math.max(-85.0511, Math.min(85.0511, latitude)) * Math.PI / 180;
  return { x: (longitude + 180) / 360, y: (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2 };
}

function fit(pins, width, height) {
  if (!pins.length) return { ...project(47.025, 28.833), zoom: 12 };
  const left = Math.min(...pins.map(pin => pin.x));
  const right = Math.max(...pins.map(pin => pin.x));
  const top = Math.min(...pins.map(pin => pin.y));
  const bottom = Math.max(...pins.map(pin => pin.y));
  let zoom = pins.length === 1 ? 14 : 13;
  while (zoom > minZoom && ((right - left) * tileSize * 2 ** zoom > width - 86 || (bottom - top) * tileSize * 2 ** zoom > height - 64)) {
    zoom--;
  }
  return { x: (left + right) / 2, y: (top + bottom) / 2, zoom };
}

function pan(camera, { dx, dy }) {
  const scale = tileSize * 2 ** camera.zoom;
  return {
    ...camera,
    x: Math.min(1, Math.max(0, camera.x - dx / scale)),
    y: Math.min(1, Math.max(0, camera.y - dy / scale)),
  };
}

function MapCanvas({ pins, chosen, select, expanded, toggle, camera, setCamera }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [offset, setOffset] = useState(null);
  const start = useMemo(() => camera ?? fit(pins, size.width, size.height), [camera, pins, size]);
  const view = offset ? pan(start, offset) : start;
  const gesture = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => Math.hypot(dx, dy) > 5,
    onPanResponderMove: (_, { dx, dy }) => setOffset({ dx, dy }),
    onPanResponderRelease: (_, { dx, dy }) => {
      setCamera(pan(start, { dx, dy }));
      setOffset(null);
    },
    onPanResponderTerminate: () => setOffset(null),
  }), [start, setCamera]);
  const scale = tileSize * 2 ** view.zoom;
  const left = Math.round(view.x * scale - size.width / 2);
  const top = Math.round(view.y * scale - size.height / 2);
  const tileCount = 2 ** view.zoom;
  const tiles = [];

  if (size.width && size.height) {
    for (let x = Math.floor(left / tileSize); x < Math.ceil((left + size.width) / tileSize); x++) {
      for (let y = Math.max(0, Math.floor(top / tileSize)); y < Math.min(tileCount, Math.ceil((top + size.height) / tileSize)); y++) {
        const uri = `${tileUrl}/${view.zoom}/${(x + tileCount) % tileCount}/${y}.png`;
        tiles.push(<Image key={`${view.zoom}/${x}/${y}`} source={{ uri, headers: tileHeaders }} accessible={false}
          style={[styles.tile, { left: x * tileSize - left, top: y * tileSize - top }]} />);
      }
    }
  }

  const zoomBy = step => setCamera({ ...view, zoom: view.zoom + step });
  return <View style={[styles.canvas, expanded && styles.fullCanvas]} onLayout={({ nativeEvent: { layout } }) => {
    setSize({ width: layout.width, height: layout.height });
  }}>
    <View {...gesture.panHandlers} style={[StyleSheet.absoluteFill, Platform.OS === 'web' && styles.webGestures]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>{tiles}</View>
      {size.width > 0 && pins.map(pin => {
        const x = pin.x * scale - left;
        const y = pin.y * scale - top;
        if (x < 0 || y < 0 || x > size.width || y > size.height) return null;
        const selected = pin.id === chosen;
        return <Pressable key={pin.id} accessibilityRole="button" accessibilityLabel={`Selectează ${pin.name}`}
          accessibilityState={{ selected }} onPress={() => select(pin.id)} hitSlop={8}
          style={[styles.pin, selected && styles.selectedPin, { left: x - 13, top: y - 13 }]}>
          <View style={styles.pinCenter} />
        </Pressable>;
      })}
    </View>
    <View style={styles.controls}>
      <Pressable accessibilityRole="button" accessibilityLabel={expanded ? 'Închide harta extinsă' : 'Extinde harta'} onPress={toggle} style={styles.control}>
        {expanded
          ? <Copy style={styles.controlText}>×</Copy>
          : <Image source={require('../assets/explore-expand.svg')} style={styles.expandIcon} accessible={false} />}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Mărește harta" disabled={view.zoom === maxZoom}
        onPress={() => zoomBy(1)} style={[styles.control, view.zoom === maxZoom && styles.disabled]}><Copy style={styles.controlText}>+</Copy></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Micșorează harta" disabled={view.zoom === minZoom}
        onPress={() => zoomBy(-1)} style={[styles.control, view.zoom === minZoom && styles.disabled]}><Copy style={styles.controlText}>−</Copy></Pressable>
    </View>
    <Pressable accessibilityRole="link" onPress={() => void Linking.openURL('https://www.openstreetmap.org/copyright')}
      style={styles.attribution}><Copy style={styles.attributionText}>© OpenStreetMap contributors</Copy></Pressable>
  </View>;
}

export function ExploreMap({ locations, mode, show, loading }) {
  const key = locations.map(gym => `${gym.id}:${gym.latitude}:${gym.longitude}`).join('|');
  return <MapPanel key={key} locations={locations} mode={mode} show={show} loading={loading} />;
}

function MapPanel({ locations, mode, show, loading }) {
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [camera, setCamera] = useState(null);
  const insets = useSafeAreaInsets();
  const pins = locations.map(gym => ({ ...gym, ...project(gym.latitude, gym.longitude) }));
  const chosen = pins.find(pin => pin.id === selected);
  const card = chosen && <Pressable accessibilityRole="button" accessibilityLabel={`${mode === 'plans' ? 'Vezi abonamentele' : 'Vezi sala'} ${chosen.name}`}
    onPress={() => { setExpanded(false); show(chosen); }} style={styles.card}>
    <View style={styles.cardText}>
      <Copy variant="strong">{chosen.name}</Copy>
      <Copy style={styles.address}>{chosen.address}</Copy>
      {mode === 'plans' && <Copy style={styles.action}>{chosen.plans_count} {chosen.plans_count === 1 ? 'abonament' : 'abonamente'}</Copy>}
    </View>
    <View style={styles.arrow}><Copy style={styles.arrowText}>›</Copy></View>
  </Pressable>;
  const map = <MapCanvas pins={pins} chosen={selected} select={setSelected} camera={camera} setCamera={setCamera}
    expanded={expanded} toggle={() => setExpanded(!expanded)} />;
  return <View style={styles.frame}>
    {expanded
      ? <View style={styles.canvas} />
      : map}
    {!expanded && (card || (!loading && !pins.length && <Copy style={styles.empty}>Nu sunt săli cu locație pe hartă pentru rezultatele actuale.</Copy>))}
    <Modal visible={expanded} onRequestClose={() => setExpanded(false)} animationType="fade">
      <View accessibilityViewIsModal style={[styles.modal, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {expanded && map}
        {card}
      </View>
    </Modal>
  </View>;
}

const styles = StyleSheet.create({
  frame: { borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: color.line, backgroundColor: color.white },
  canvas: { height: 254, overflow: 'hidden', backgroundColor: color.sage },
  fullCanvas: { flex: 1, height: undefined },
  modal: { flex: 1, backgroundColor: color.white },
  webGestures: { touchAction: 'none', cursor: 'grab' },
  tile: { position: 'absolute', width: tileSize, height: tileSize },
  controls: { position: 'absolute', right: 10, top: 10, gap: 6 },
  control: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  controlText: { fontSize: 22, lineHeight: 26 },
  disabled: { opacity: 0.55 },
  expandIcon: { width: 16, height: 16 },
  pin: { position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: color.green, borderWidth: 2, borderColor: color.white, alignItems: 'center', justifyContent: 'center', elevation: 3, boxShadow: '0 2px 5px #192d2566' },
  selectedPin: { backgroundColor: color.forest, zIndex: 1, transform: [{ scale: 1.2 }] },
  pinCenter: { width: 7, height: 7, borderRadius: 4, backgroundColor: color.white },
  attribution: { position: 'absolute', bottom: 0, right: 0, paddingHorizontal: 5, backgroundColor: '#fffffff2' },
  attributionText: { color: '#244e41', fontSize: 10, lineHeight: 16 },
  card: { paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: color.white },
  cardText: { flex: 1 },
  address: { color: color.muted, fontSize: 13 },
  action: { color: color.green, fontSize: 13, fontFamily: 'JakartaSemiBold' },
  arrow: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: color.green },
  arrowText: { color: color.white, fontSize: 22, lineHeight: 26 },
  empty: { paddingHorizontal: 14, paddingVertical: 10, color: color.muted, fontSize: 13 },
});
