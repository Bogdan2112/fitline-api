import { Image } from 'expo-image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GoogleMapCanvas } from './GoogleMapCanvas';
import { mapLocations } from './googleMaps';
import { photoUrl } from './api';
import { gymAddress, gymOpeningStatus } from './mapPreviewData';
import { useClock } from './useClock';
import { color, Copy } from './ui';

const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
const mapId = process.env.EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID?.trim() || 'DEMO_MAP_ID';

function GymPreview({ gym, mode, close, visit, plans }) {
  const now = useClock();
  const hours = gymOpeningStatus(gym, now);
  const [photoFailed, setPhotoFailed] = useState(false);
  return <View style={styles.card} accessibilityLiveRegion="polite">
    <View style={styles.cardHeading}>
      {gym.photo_url && !photoFailed ? <Image source={{ uri: photoUrl(gym.photo_url) }} contentFit="cover" style={styles.photo} onError={() => setPhotoFailed(true)} accessible={false} />
        : <View style={[styles.photo, { backgroundColor: color.sage, alignItems: 'center', justifyContent: 'center' }]}><Image source={require('../assets/map-location.svg')} style={{ width: 28, height: 28 }} accessible={false} /></View>}
      <View style={{ flex: 1, minWidth: 0, gap: 8, paddingRight: 28 }}>
        <Copy style={styles.gymName}>{gym.name}</Copy>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: hours.open ? color.green : color.muted }} />
          <Copy style={[styles.address, { flex: 1, color: hours.open ? color.green : color.muted }]}>{hours.label}</Copy>
        </View>
      </View>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="Închide detaliile sălii de pe hartă" onPress={close} style={styles.close}><Copy style={{ fontSize: 27, lineHeight: 30, color: color.muted }}>×</Copy></Pressable>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Image source={require('../assets/map-location.svg')} style={{ width: 20, height: 20 }} accessible={false} />
      <Copy style={[styles.address, { flex: 1, color: color.ink }]}>{gymAddress(gym)}</Copy>
    </View>
    {!!gym.facilities?.length && <View style={styles.facilities}>{gym.facilities.slice(0, 3).map(facility => <View key={facility} style={styles.facility}><Copy style={{ fontSize: 11, lineHeight: 16 }}>{facility}</Copy></View>)}</View>}
    <View style={styles.actions}>
      <Pressable accessibilityRole="button" onPress={visit} style={({ pressed }) => [styles.visit, pressed && { opacity: 0.8 }]}>
        <Copy style={{ color: color.white, fontFamily: 'JakartaBold', textAlign: 'center', fontSize: 16 }}>Detalii sală</Copy>
      </Pressable>
    </View>
    {mode === 'plans' && <Pressable accessibilityRole="button" onPress={plans} style={styles.planButton}><Copy variant="link" style={{ fontSize: 12 }}>Vezi abonamentele</Copy></Pressable>}
  </View>;
}

export function ExploreMap({ locations, mode, show, loading, openGym }) {
  const pins = useMemo(() => mapLocations(locations), [locations]);
  return <MapPanel locations={pins} mode={mode} show={show} openGym={openGym} loading={loading} />;
}

function MapPanel({ locations, mode, show, openGym, loading }) {
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState(apiKey ? 'loading' : 'unavailable');
  const [attempt, setAttempt] = useState(0);
  const [fitRequest, setFitRequest] = useState(0);
  const mapFrame = useRef(null);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const closeExpanded = () => {
    if (document.fullscreenElement === mapFrame.current) void document.exitFullscreen().catch(() => setExpanded(false));
    setExpanded(false);
  };
  const toggleExpanded = () => {
    if (expanded) { closeExpanded(); return; }
    if (mapFrame.current?.requestFullscreen) {
      void mapFrame.current.requestFullscreen().then(() => setExpanded(true)).catch(() => setExpanded(true));
    } else setExpanded(true);
  };
  useEffect(() => {
    const changed = () => { if (!document.fullscreenElement) setExpanded(false); };
    document.addEventListener('fullscreenchange', changed);
    return () => document.removeEventListener('fullscreenchange', changed);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = event => { if (event.key === 'Escape') setExpanded(false); };
    window.addEventListener('keydown', close);
    return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', close); };
  }, [expanded]);
  const chosen = locations.find(gym => gym.id === selected);
  const mapHeight = width >= 768 ? 400 : Math.max(300, Math.min(360, height * 0.44));
  const retry = () => { setStatus('loading'); setAttempt(value => value + 1); };
  const selection = chosen && <GymPreview key={chosen.id} gym={chosen} mode={mode} close={() => setSelected(null)}
    visit={() => { closeExpanded(); openGym(chosen); }} plans={() => { closeExpanded(); show(chosen); }} />;
  const map = <View style={[styles.canvas, expanded ? styles.fullCanvas : { height: mapHeight }]}>
    {apiKey && <GoogleMapCanvas key={attempt} locations={locations} apiKey={apiKey} mapId={mapId} fitRequest={fitRequest}
      select={setSelected} selected={chosen?.id ?? null} ready={() => setStatus('ready')} fail={() => setStatus('error')} />}
    {status !== 'ready' && <View style={styles.status}>
      {status === 'loading' ? <><ActivityIndicator color={color.green} /><Copy style={styles.statusText}>Se încarcă harta…</Copy></> : <>
        <Copy variant="strong">Google Maps</Copy>
        <Copy style={styles.statusText}>Harta nu este disponibilă momentan.</Copy>
        {apiKey && <Pressable accessibilityRole="button" onPress={retry} style={styles.planButton}><Copy variant="link">Încearcă din nou</Copy></Pressable>}
      </>}
    </View>}
    {status === 'ready' && <Pressable accessibilityRole="button" accessibilityLabel="Arată toate rezultatele pe hartă" onPress={() => setFitRequest(value => value + 1)} style={styles.recenter}>
      <Copy style={{ fontSize: 11, color: color.green, fontFamily: 'JakartaSemiBold' }}>Arată rezultatele</Copy>
    </Pressable>}
    <Pressable accessibilityRole="button" accessibilityLabel={expanded ? 'Închide harta extinsă' : 'Extinde harta'}
      onPress={toggleExpanded} style={({ pressed }) => [styles.expand, pressed && { opacity: 0.7 }]}>
      {expanded ? <Copy style={{ fontSize: 24, lineHeight: 28 }}>×</Copy> : <Image source={require('../assets/explore-expand.svg')} style={{ width: 18, height: 18 }} accessible={false} />}
    </Pressable>
  </View>;
  return <View style={{ width: '100%', minWidth: 0, gap: 8 }}>
    <View ref={mapFrame} accessibilityViewIsModal={expanded} style={[styles.frame, expanded && { height: height - insets.top - insets.bottom, borderRadius: 0 }]}>
      {map}{selection}
    </View>
    {!loading && !locations.length && <Copy style={styles.empty}>Nu există săli cu locație pentru filtrele selectate</Copy>}
  </View>;
}

const styles = StyleSheet.create({
  frame: { width: '100%', minWidth: 0, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: color.line, backgroundColor: color.sage },
  canvas: { width: '100%', minWidth: 0, overflow: 'hidden', backgroundColor: color.sage, zIndex: 0 },
  fullCanvas: { flex: 1 },
  modal: { flex: 1, backgroundColor: color.white },
  status: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24, backgroundColor: color.sage },
  statusText: { color: color.muted, fontSize: 13, textAlign: 'center' },
  expand: { position: 'absolute', right: 12, top: 12, width: 44, height: 44, borderRadius: 14, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  recenter: { position: 'absolute', left: 12, top: 12, minHeight: 44, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  card: { alignSelf: 'center', width: '94%', maxWidth: 480, marginTop: -24, marginBottom: 10, padding: 16, gap: 14, borderRadius: 24, backgroundColor: color.white, borderWidth: 1, borderColor: color.line, boxShadow: '0 4px 18px #0f1f1714', zIndex: 1 },
  cardHeading: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  photo: { width: 76, height: 84, borderRadius: 16 },
  gymName: { fontFamily: 'JakartaBold', fontSize: 18, lineHeight: 24, letterSpacing: -0.4 },
  close: { position: 'absolute', top: 6, right: 3, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  address: { color: color.muted, fontSize: 12, lineHeight: 18 },
  facilities: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  facility: { borderRadius: 99, backgroundColor: color.cream, paddingVertical: 6, paddingHorizontal: 10 },
  actions: { flexDirection: 'row', gap: 10 },
  visit: { flex: 1, minWidth: 0, minHeight: 50, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: color.green, alignItems: 'center', justifyContent: 'center' },
  planButton: { minHeight: 44, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingHorizontal: 4, color: color.muted, fontSize: 12, lineHeight: 18 },
});
