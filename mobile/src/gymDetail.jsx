import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { allPages, data, photoUrl } from './api';
import { DesignScreen } from './DesignScreen';
import { accessDescription, money } from './exploreData';
import { filterGymPlans } from './membershipPlanData';
import { Pagination } from './Pagination';
import { useResource } from './useResource';
import { Button, Card, color, Copy, Empty, Field, FilterBar, Notice, Photo, Row, Tag } from './ui';

const labels = ['Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm', 'Dum'];
const fullDays = ['Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă', 'Duminică'];

function openingGroups(hours = []) {
  const groups = [];
  for (const hour of [...hours].sort((a, b) => a.day_of_week - b.day_of_week)) {
    const text = hour.is_closed ? 'Închis' : `${hour.opens_at?.slice(0, 5)}–${hour.closes_at?.slice(0, 5)}`;
    const last = groups.at(-1);
    if (last && last.text === text && last.end + 1 === hour.day_of_week) last.end = hour.day_of_week;
    else groups.push({ start: hour.day_of_week, end: hour.day_of_week, text });
  }
  return groups.map(group => `${labels[group.start - 1]}${group.end !== group.start ? `–${labels[group.end - 1]}` : ''} ${group.text}`);
}

function Gallery({ gym }) {
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const scroll = useRef(null);
  const [position] = useState(() => new Animated.Value(0));
  const offset = useRef(0);
  const running = useRef(false);
  const [moving, setMoving] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    const listener = position.addListener(({ value }) => scroll.current?.scrollTo({ x: value, animated: false }));
    return () => { position.stopAnimation(); position.removeListener(listener); };
  }, [position]);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (active) setReduceMotion(value); });
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { active = false; subscription.remove(); };
  }, []);
  const photos = gym.photos || [];
  const hours = openingGroups(gym.opening_hours);
  const choose = next => {
    if (!width || next < 0 || next >= photos.length) return;
    position.stopAnimation();
    position.setValue(offset.current);
    setIndex(next);
    running.current = true;
    setMoving(true);
    Animated.timing(position, { toValue: next * width, duration: reduceMotion ? 0 : 280, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(() => {
      running.current = false;
      setMoving(false);
    });
  };
  return <View style={{ gap: 8 }}>
    <View style={styles.gallery} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {photos.length ? <ScrollView ref={scroll} horizontal pagingEnabled={!moving} showsHorizontalScrollIndicator={false} directionalLockEnabled
        scrollEventThrottle={16} onScroll={event => { offset.current = event.nativeEvent.contentOffset.x; }}
        onScrollBeginDrag={() => { position.stopAnimation(); running.current = false; setMoving(false); }}
        accessibilityLabel={`Galerie ${gym.name}`} onMomentumScrollEnd={event => { if (!running.current && width) setIndex(Math.round(event.nativeEvent.contentOffset.x / width)); }}>
        {width > 0 && photos.map((photo, position) => <Photo key={photo.id} uri={photoUrl(photo.url)} label={`${gym.name}, fotografia ${position + 1}`} style={{ width, height: 224, borderRadius: 0 }} />)}
      </ScrollView> : <View style={styles.noPhoto}><Copy variant="small">Nu sunt fotografii disponibile</Copy></View>}
      {photos.length > 1 && <View pointerEvents="box-none" style={styles.photoArrows}>
        <Pressable accessibilityRole="button" accessibilityLabel="Fotografia precedentă" disabled={index === 0} onPress={() => choose(index - 1)} style={[styles.photoArrow, index === 0 && styles.disabledArrow]}><Copy style={styles.arrowText}>‹</Copy></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Fotografia următoare" disabled={index === photos.length - 1} onPress={() => choose(index + 1)} style={[styles.photoArrow, index === photos.length - 1 && styles.disabledArrow]}><Copy style={styles.arrowText}>›</Copy></Pressable>
      </View>}
      {photos.length > 1 && <View style={styles.photoCount}><Copy style={{ fontSize: 11, color: color.white }}>{index + 1} / {photos.length}</Copy></View>}
    </View>
    {!!hours.length && <View style={styles.hours} accessibilityLabel="Program de acces">
      {hours.map(text => {
        const separator = text.indexOf(' ');
        return <View key={text} style={styles.hourBadge}><Row style={{ gap: 5 }}><View style={styles.dot} /><Copy style={{ fontSize: 11, color: color.muted }}>{text.slice(0, separator)}</Copy></Row><Copy style={{ fontSize: 11, fontFamily: 'JakartaSemiBold' }}>{text.slice(separator + 1)}</Copy></View>;
      })}
    </View>}
  </View>;
}

export function WeeklySchedule({ schedule = [] }) {
  const [day, setDay] = useState(1);
  const records = schedule.filter(record => record.day_of_week === day).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const groups = [['DIMINEAȚĂ', 0, 12], ['PRÂNZ', 12, 17], ['SEARĂ', 17, 24]];
  return <View style={{ gap: 16 }}>
    <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><Copy variant="heading">Program săptămânal</Copy><View style={styles.weekCount}><Copy style={{ fontSize: 10, color: color.green, fontFamily: 'JakartaBold' }}>{schedule.length} {schedule.length === 1 ? 'clasă' : 'clase'} / săptămână</Copy></View></Row>
    <View style={{ flexDirection: 'row', gap: 6 }}>{labels.map((label, position) => {
      const active = day === position + 1;
      return <Pressable key={label} accessibilityRole="button" accessibilityLabel={fullDays[position]} accessibilityState={{ selected: active }} onPress={() => setDay(position + 1)} style={[styles.day, active && styles.selectedDay]}>
        <Copy style={{ fontSize: 11, color: active ? color.white : color.muted }}>{label}</Copy>
      </Pressable>;
    })}</View>
    {!records.length && <Empty title="Nu sunt clase în orarul acestei zile" detail="Alege altă zi pentru a vedea programul sălii." />}
    {groups.map(([label, from, until]) => {
      const entries = records.filter(record => { const hour = Number(record.starts_at.split(':')[0]); return hour >= from && hour < until; });
      return entries.length ? <View key={label} style={{ gap: 10 }}><Copy style={styles.period}>{label}</Copy>{entries.map(record => <View key={record.id} style={styles.classCard}>
        <View style={{ width: 54, gap: 2 }}><Copy style={{ color: color.green, fontFamily: 'JakartaBold', fontSize: 16 }}>{record.starts_at}</Copy><Copy style={{ fontSize: 11, color: color.muted }}>{record.duration_minutes} min</Copy></View>
        <View style={{ flex: 1, gap: 2 }}><Copy style={{ fontFamily: 'JakartaSemiBold', fontSize: 14 }}>{record.name}</Copy>{record.description?.match(/Antrenor: ([^.]+)\./)?.[1] && <Copy style={{ fontSize: 11, color: color.muted }}>{record.description.match(/Antrenor: ([^.]+)\./)[1]}</Copy>}</View>
      </View>)}</View> : null;
    })}
  </View>;
}


export function GymDetail({ actions, go, params, development }) {
  const id = params.gym;
  const [planQuery, setPlanQuery] = useState('');
  const [planDuration, setPlanDuration] = useState('');
  const [planPage, setPlanPage] = useState(1);
  const load = useCallback(async (api, signal) => {
    const [gym, plans] = await Promise.all([api(`/v1/gyms/${id}`, { signal }).then(data), allPages(api, `/v1/gyms/${id}/membership-plans`, signal)]);
    return { gym, plans };
  }, [id]);
  const resource = useResource(id && `gym-${id}`, load);
  const { gym, plans = [] } = resource.value || {};
  const matchingPlans = filterGymPlans(plans, planQuery, planDuration);
  const durations = [...new Set(plans.map(plan => plan.duration_days))].sort((a, b) => a - b);
  const displayedPage = Math.min(planPage, Math.max(1, Math.ceil(matchingPlans.length / 6)));
  const searchMap = () => void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${gym.address || gym.name}, ${gym.city}`)}`).catch(development);
  return <DesignScreen number={6} actions={actions} patches={{ 'I168:7990;131:5741': gym?.name || 'Detalii sală' }} notice={<Notice message={resource.error} retry={resource.reload} />} refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={color.green} />}>
    <View style={styles.body}>{gym && <>
      <Gallery key={`gallery-${gym.id}`} gym={gym} />
      <Row><View style={{ flex: 1, gap: 4 }}><Copy variant="heading">{gym.name}</Copy><Copy style={{ fontSize: 13, color: color.muted }}>{gym.address || gym.city}</Copy></View><Pressable accessibilityRole="button" accessibilityLabel="Deschide locația" onPress={searchMap} style={styles.external}><Image source={require('../assets/figma/3d789d0a-3a02-44ad-a1e2-e861b91dfade.svg')} style={{ width: 20, height: 20 }} /></Pressable></Row>
      {!!gym.facilities?.length && <View style={styles.facilities}>{gym.facilities.map(facility => <View key={facility} style={styles.facility}><Copy style={{ fontSize: 13 }}>{facility}</Copy></View>)}</View>}
      {gym.description && <Copy style={{ fontSize: 15, lineHeight: 23 }}>{gym.description}</Copy>}
      <WeeklySchedule key={`schedule-${gym.id}`} schedule={gym.weekly_schedule} />
      <Button kind="secondary" onPress={() => go(3, { gym: id, source: 'explore' })}>Vezi grila săptămânală completă</Button>
      <Copy variant="heading">Abonamente disponibile</Copy>
      <Field label="Caută abonamente" value={planQuery} change={value => { setPlanQuery(value); setPlanPage(1); }} placeholder="Full Time, Part Time, Weekend…" />
      <FilterBar><Tag selected={!planDuration} onPress={() => { setPlanDuration(''); setPlanPage(1); }}>Toate duratele</Tag>{durations.map(duration => <Tag key={duration} selected={planDuration === duration} onPress={() => { setPlanDuration(duration); setPlanPage(1); }}>{duration} zile</Tag>)}</FilterBar>
      <Copy variant="small">{matchingPlans.length} {matchingPlans.length === 1 ? 'abonament' : 'abonamente'}</Copy>
      {!!plans.length && !matchingPlans.length && <Empty title="Niciun abonament pentru filtrele alese" detail="Schimbă durata sau termenul căutat." />}
      {!plans.length && <Copy variant="small">Nu sunt abonamente disponibile momentan.</Copy>}
      {matchingPlans.slice((displayedPage - 1) * 6, displayedPage * 6).map(plan => <Card key={plan.id} style={{ gap: 14, padding: 16 }}><Copy variant="heading">{plan.name}</Copy><Row style={{ alignItems: 'baseline', gap: 4 }}><Copy style={{ fontSize: 28, fontFamily: 'JakartaExtraBold', color: color.green }}>{money(Number(plan.price_amount) / 100, plan.currency)}</Copy><Copy variant="small">/ {plan.duration_days} zile</Copy></Row><Copy variant="small">{accessDescription(plan)}</Copy><Button onPress={() => go(plan.access_ends_at ? 33 : 32, { gym: id, plan: plan.id })}>Alege abonament</Button></Card>)}
      <Pagination page={displayedPage} lastPage={Math.ceil(matchingPlans.length / 6)} onChange={setPlanPage} />
      <Copy variant="heading">Locație și acces</Copy>
      <Pressable accessibilityRole="button" accessibilityLabel="Deschide adresa în hartă" onPress={searchMap} style={styles.map}>
        <Image source={require('../assets/figma/40212957-13a4-4c30-8ae1-e58a6cdbd864.svg')} style={{ position: 'absolute', width: 351, height: 160, alignSelf: 'center' }} />
        <View style={{ alignSelf: 'center', marginTop: 42, width: 40, height: 40 }}><Image source={require('../assets/figma/df2aa189-1f5f-4ced-94bf-740aad6f0fb7.svg')} style={{ width: 40, height: 40, position: 'absolute' }} /><Image source={require('../assets/figma/70a6578a-6aa6-4702-85a0-30dac4ecffb4.svg')} style={{ width: 32, height: 32, position: 'absolute', top: 4, left: 4 }} /><Image source={require('../assets/figma/f6f65139-f66a-4c13-87ce-929ee37b30f5.svg')} style={{ width: 8, height: 8, position: 'absolute', top: 16, left: 16 }} /></View>
        <View style={styles.mapAddress}><Copy style={{ flex: 1, fontSize: 12 }}>{gym.address || gym.city}</Copy><Copy style={{ color: color.green, fontSize: 12 }}>Deschide</Copy></View>
      </Pressable>
      {gym.phone && <Button kind="secondary" onPress={() => Linking.openURL(`tel:${gym.phone}`).catch(development)}>Sună la sală</Button>}
    </>}</View>
  </DesignScreen>;
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40, gap: 24 },
  gallery: { height: 224, borderRadius: 24, overflow: 'hidden', backgroundColor: color.sage },
  noPhoto: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  hours: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 2 },
  hourBadge: { flexGrow: 1, flexBasis: 96, minWidth: 96, backgroundColor: color.white, borderWidth: 1, borderColor: color.line, borderRadius: 16, paddingHorizontal: 8, paddingVertical: 7, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 2 },
  photoArrows: { position: 'absolute', top: 90, left: 10, right: 10, flexDirection: 'row', justifyContent: 'space-between' },
  photoArrow: { width: 44, height: 44, borderRadius: 44, backgroundColor: '#fffffff0', alignItems: 'center', justifyContent: 'center' },
  disabledArrow: { opacity: 0.45 },
  arrowText: { fontSize: 26, lineHeight: 32, color: color.green },
  dot: { width: 6, height: 6, borderRadius: 9, backgroundColor: '#10b981' },
  photoCount: { position: 'absolute', top: 12, right: 12, backgroundColor: '#0f1f1799', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5 },
  galleryArrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  external: { width: 44, height: 44, borderRadius: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: color.sage },
  facilities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  facility: { borderWidth: 1, borderColor: color.line, borderRadius: 99, backgroundColor: color.white, paddingHorizontal: 16, minHeight: 40, justifyContent: 'center' },
  weekCount: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#d8f3e9' },
  day: { flex: 1, minWidth: 0, height: 56, borderRadius: 16, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, justifyContent: 'center', alignItems: 'center', gap: 2 },
  selectedDay: { backgroundColor: color.green, borderColor: color.green },
  period: { fontSize: 11, letterSpacing: 1.2, color: color.muted, fontFamily: 'JakartaSemiBold' },
  classCard: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12, minHeight: 70, borderWidth: 1, borderColor: color.line, borderRadius: 24, backgroundColor: color.white, alignItems: 'center' },

  map: { height: 160, borderRadius: 24, overflow: 'hidden', backgroundColor: color.sage },
  mapAddress: { position: 'absolute', left: 14, right: 14, bottom: 12, minHeight: 42, borderRadius: 16, backgroundColor: color.white, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8 },
});
