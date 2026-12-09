import { Image } from 'expo-image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { photoUrl } from './api';
import { chisinauCenter, mapLocations } from './googleMaps';
import { gymAddress, gymOpeningStatus } from './mapPreviewData';
import { useClock } from './useClock';
import { Button, color, Copy } from './ui';

const initialRegion = {
  latitude: chisinauCenter.lat, longitude: chisinauCenter.lng,
  latitudeDelta: 0.12, longitudeDelta: 0.12,
};

function GymPreview({ gym, mode, close, visit, plans }) {
  const now = useClock();
  const hours = gymOpeningStatus(gym, now);
  const [photoFailed, setPhotoFailed] = useState(false);
  return <View style={styles.card} accessibilityLiveRegion="polite">
    <View style={styles.cardHeading}>
      {gym.photo_url && !photoFailed
        ? <Image source={{ uri: photoUrl(gym.photo_url) }} contentFit="cover" style={styles.photo} onError={() => setPhotoFailed(true)} accessible={false} />
        : <View style={[styles.photo, styles.photoFallback]}><Image source={require('../assets/map-location.svg')} style={styles.locationIcon} accessible={false} /></View>}
      <View style={styles.cardText}>
        <Copy style={styles.gymName}>{gym.name}</Copy>
        <Copy style={[styles.address, { color: hours.open ? color.green : color.muted }]}>{hours.label}</Copy>
      </View>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="Închide detaliile sălii de pe hartă" onPress={close} style={styles.close}>
      <Copy style={styles.closeText}>×</Copy>
    </Pressable>
    <Copy style={styles.address}>{gymAddress(gym)}</Copy>
    {!!gym.facilities?.length && <View style={styles.facilities}>{gym.facilities.slice(0, 3).map(facility =>
      <View key={facility} style={styles.facility}><Copy style={styles.facilityText}>{facility}</Copy></View>)}
    </View>}
    <Button onPress={visit}>Detalii sală</Button>
    {mode === 'plans' && <Pressable accessibilityRole="button" onPress={plans} style={styles.planButton}>
      <Copy variant="link">Vezi abonamentele</Copy>
    </Pressable>}
  </View>;
}

export function ExploreMap({ locations, mode, show, loading, openGym }) {
  const mapRef = useRef(null);
  const [region, setRegion] = useState(initialRegion);
  const fitted = useRef(false);
  const [ready, setReady] = useState(0);
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const insets = useSafeAreaInsets();
  const pins = useMemo(() => mapLocations(locations), [locations]);
  const chosen = pins.find(gym => gym.id === selected);
  const fitResults = useCallback(() => {
    if (!mapRef.current) return;
    if (!pins.length) {
      mapRef.current.animateToRegion(initialRegion, 300);
    } else if (pins.every(gym => gym.latitude === pins[0].latitude && gym.longitude === pins[0].longitude)) {
      mapRef.current.animateToRegion({
        latitude: pins[0].latitude, longitude: pins[0].longitude,
        latitudeDelta: 0.035, longitudeDelta: 0.035,
      }, 300);
    } else {
      mapRef.current.fitToCoordinates(pins.map(gym => ({ latitude: gym.latitude, longitude: gym.longitude })), {
        edgePadding: { top: 64, right: 48, bottom: 48, left: 48 }, animated: true,
      });
    }
  }, [pins]);
  useEffect(() => {
    if (!ready || fitted.current || !pins.length) return;
    fitted.current = true;
    fitResults();
  }, [ready, pins, fitResults]);

  const preview = chosen && <GymPreview key={chosen.id} gym={chosen} mode={mode} close={() => setSelected(null)}
    visit={() => { setExpanded(false); openGym(chosen); }}
    plans={() => { setExpanded(false); show(chosen); }} />;
  const map = <View style={[styles.canvas, expanded && styles.fullCanvas]}>
    <MapView ref={mapRef} provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
      style={StyleSheet.absoluteFill} initialRegion={region} userInterfaceStyle="light"
      onMapReady={() => setReady(value => value + 1)} onRegionChangeComplete={setRegion}
      toolbarEnabled={false} zoomControlEnabled rotateEnabled={false} pitchEnabled={false}>
      {pins.map(gym => <Marker key={gym.id} identifier={String(gym.id)}
        coordinate={{ latitude: gym.latitude, longitude: gym.longitude }}
        pinColor={gym.id === selected ? color.forest : color.green}
        accessibilityLabel={`Selectează ${gym.name}`} onPress={() => setSelected(gym.id)} />)}
    </MapView>
    <Pressable accessibilityRole="button" accessibilityLabel="Arată rezultatele pe hartă" onPress={fitResults}
      disabled={!ready} style={({ pressed }) => [styles.recenter, pressed && styles.pressed]}>
      <Copy variant="link" style={styles.controlLabel}>Arată rezultatele</Copy>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={expanded ? 'Închide harta extinsă' : 'Extinde harta'}
      onPress={() => setExpanded(value => !value)} style={({ pressed }) => [styles.expand, pressed && styles.pressed]}>
      {expanded ? <Copy style={styles.closeText}>×</Copy>
        : <Image source={require('../assets/explore-expand.svg')} style={styles.expandIcon} accessible={false} />}
    </Pressable>
  </View>;
  return <View style={styles.frame}>
    {expanded ? <View style={styles.canvas} /> : map}
    {!expanded && preview}
    {!loading && !pins.length && <Copy style={styles.empty}>Nu sunt săli cu locație pe hartă pentru rezultatele actuale.</Copy>}
    <Modal visible={expanded} onRequestClose={() => setExpanded(false)} animationType="fade">
      <View accessibilityViewIsModal style={[styles.modal, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {expanded && map}
        {expanded && preview}
      </View>
    </Modal>
  </View>;
}

const styles = StyleSheet.create({
  frame: { borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: color.line, backgroundColor: color.sage },
  canvas: { height: 254, overflow: 'hidden', backgroundColor: color.sage },
  fullCanvas: { flex: 1, height: undefined, minHeight: 180 },
  modal: { flex: 1, backgroundColor: color.sage },
  recenter: { position: 'absolute', left: 10, top: 10, minHeight: 48, maxWidth: '70%', paddingHorizontal: 12, borderRadius: 14, backgroundColor: color.white, justifyContent: 'center' },
  controlLabel: { fontSize: 12 },
  expand: { position: 'absolute', right: 10, top: 10, width: 48, height: 48, borderRadius: 14, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  expandIcon: { width: 18, height: 18 },
  card: { margin: 10, padding: 16, gap: 12, borderRadius: 24, backgroundColor: color.white },
  cardHeading: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  cardText: { flex: 1, minWidth: 0, paddingRight: 28, gap: 6 },
  photo: { width: 64, height: 72, borderRadius: 16 },
  photoFallback: { backgroundColor: color.sage, alignItems: 'center', justifyContent: 'center' },
  locationIcon: { width: 28, height: 28 },
  gymName: { fontFamily: 'JakartaBold', fontSize: 18, lineHeight: 25 },
  address: { color: color.muted, fontSize: 12, lineHeight: 18 },
  close: { position: 'absolute', right: 4, top: 4, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: color.muted, fontSize: 27, lineHeight: 32 },
  facilities: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  facility: { backgroundColor: color.cream, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99 },
  facilityText: { fontSize: 11, lineHeight: 17 },
  planButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  empty: { padding: 14, color: color.muted, fontSize: 12, lineHeight: 18 },
  pressed: { opacity: 0.7 },
});
