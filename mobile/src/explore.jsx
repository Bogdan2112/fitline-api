import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { data, photoUrl } from './api';
import { DesignFragment, DesignScreen } from './DesignScreen';
import { designs } from './design';
import { Segments } from './progress';
import { Pagination } from './Pagination';
import { usePagedResource } from './usePagedResource';
import { useResource } from './useResource';
import { accessDescription, accessLabels, activeChips, categoryLabels, exploreQuery, money, sortLabels, withoutChip } from './exploreData';
import { Button, Card, color, Copy, Empty, Notice, Row } from './ui';

function findHeader(node) {
  if (typeof node === 'string') return null;
  if (node.name === 'Header') return node.id;
  for (const child of node.children || []) {
    const found = findHeader(child);
    if (found) return found;
  }
  return null;
}
const headerId = findHeader(designs[5]);
function useDebounced(value, delay = 250) {
  const [current, setCurrent] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setCurrent(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return current;
}
function Header({ back, mode }) {
  return <View style={styles.header}>
    <Pressable accessibilityRole="button" accessibilityLabel="Înapoi" onPress={back} style={styles.back}><DesignFragment number={55} id="114:1649" /></Pressable>
    <View style={styles.fill}><Copy style={styles.headerTitle}>Explorează</Copy><Copy style={styles.small}>{mode === 'plans' ? 'Găsește abonamentul potrivit' : 'Găsește sala potrivită'}</Copy></View>
    <DesignFragment number={55} id="I145:7510;131:5742" />
  </View>;
}
function Chip({ children, selected, onPress }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
    style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}>
    <Copy style={[styles.chipText, selected && styles.onGreen]}>{selected ? '✓ ' : ''}{children}</Copy>
  </Pressable>;
}
function Choices({ title, options, values = [], change }) {
  return <View style={styles.section}><Copy variant="strong">{title}</Copy><View style={styles.wrap}>
    {options.map(([value, label]) => <Chip key={value} selected={values.includes(value)} onPress={() => change(values.includes(value) ? values.filter(item => item !== value) : [...values, value])}>{label}</Chip>)}
  </View></View>;
}
function PriceRange({ min, max, change }) {
  const width = useRef(250);
  const thumb = useRef('min');
  const low = Number.isFinite(Number(min)) ? Number(min ?? 0) : 0;
  const high = Number.isFinite(Number(max)) ? Number(max ?? 2000) : 2000;
  const limit = Math.max(2000, low, high);
  const valueAt = event => Math.round(Math.max(0, Math.min(1, event.nativeEvent.locationX / width.current)) * limit / 25) * 25;
  const move = event => {
    const value = valueAt(event);
    change(thumb.current === 'min' ? Math.min(value, high) : low, thumb.current === 'max' ? Math.max(value, low) : high);
  };
  return <View style={styles.section}>
    <Row style={{ justifyContent: 'space-between' }}><Copy variant="strong">Preț / 30 zile</Copy><Copy style={styles.greenText}>{low} – {high} lei</Copy></Row>
    <View style={{ height: 44, justifyContent: 'center', marginHorizontal: 14 }} onLayout={event => { width.current = event.nativeEvent.layout.width; }}
      onStartShouldSetResponder={() => true} onResponderGrant={event => { const value = valueAt(event); thumb.current = Math.abs(value - low) <= Math.abs(value - high) ? 'min' : 'max'; move(event); }} onResponderMove={move}>
      <View style={styles.track} /><View style={[styles.track, { left: `${low / limit * 100}%`, right: `${100 - high / limit * 100}%`, backgroundColor: color.green }]} />
      {[low, high].map((value, index) => <View key={index} pointerEvents="none" style={[styles.thumb, { left: `${value / limit * 100}%` }]} />)}
    </View>
    <Row><View style={styles.fill}><Copy style={styles.small}>Minim (lei)</Copy><TextInput accessibilityLabel="Preț minim în lei" keyboardType="numeric" value={min == null ? '' : String(min)} placeholder="0" onChangeText={value => change(value === '' ? undefined : value.replace(/[^0-9.]/g, ''), max)} style={styles.priceInput} /></View>
      <View style={styles.fill}><Copy style={styles.small}>Maxim (lei)</Copy><TextInput accessibilityLabel="Preț maxim în lei" keyboardType="numeric" value={max == null ? '' : String(max)} placeholder="2000" onChangeText={value => change(min, value === '' ? undefined : value.replace(/[^0-9.]/g, ''))} style={styles.priceInput} /></View></Row>
  </View>;
}
function FilterSheet({ visible, close, mode, filters, apply, options, query }) {
  const [draft, setDraft] = useState(filters);
  const [error, setError] = useState('');
  const { height, width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const update = (key, value) => { setError(''); setDraft(previous => ({ ...previous, [key]: value })); };
  const previewFilters = useDebounced(exploreQuery({ ...draft, q: query, per_page: 1 }));
  const path = `/v1/explore/${mode}?${previewFilters}`;
  const load = useCallback((api, signal) => api(path, { signal }), [path]);
  const preview = useResource(visible && `explore-preview:${path}`, load);
  const open = () => { setDraft(filters); setError(''); };
  const submit = () => {
    if ([draft.min_price, draft.max_price].some(value => value != null && (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 1000000))) return setError('Introdu prețuri între 0 și 1.000.000 lei.');
    if (draft.min_price != null && draft.max_price != null && Number(draft.max_price) < Number(draft.min_price)) return setError('Prețul maxim trebuie să fie mai mare sau egal cu prețul minim.');
    apply(draft); close();
  };
  const areas = [...new Set([...(options.areas || []), 'Centru', 'Botanica', 'Ciocana', 'Râșcani', 'Buiucani'])];
  const facilities = [...new Set([...(options.facilities || []), 'Piscină', 'Saună', 'Clase de grup', 'Parcare', 'Studio Reformer', 'Zonă forță'])];
  return <Modal visible={visible} transparent animationType="slide" onShow={open} onRequestClose={close}>
    <View style={styles.scrim}><Pressable accessibilityRole="button" accessibilityLabel="Închide filtrele" onPress={close} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={[styles.sheet, { width: Math.min(width, 440), maxHeight: height * (mode === 'plans' ? 0.86 : 0.76) }]}>
        <View style={styles.handle} /><Row style={styles.sheetHeading}><Copy style={styles.sheetTitle}>{mode === 'plans' ? 'Filtre' : 'Filtre săli'}</Copy><Pressable accessibilityRole="button" onPress={() => { setDraft({}); setError(''); }} style={styles.textButton}><Copy style={styles.greenText}>Resetează</Copy></Pressable></Row>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetContent}>
          {mode === 'plans' && <Choices title="Tip abonament" options={Object.entries(categoryLabels)} values={draft.categories} change={value => update('categories', value)} />}
          <Choices title="Zonă" options={areas.map(area => [area, area])} values={draft.areas} change={value => update('areas', value)} />
          {mode === 'plans' && <Choices title="Sală" options={(options.gyms || []).map(gym => [gym.id, gym.name])} values={draft.gym_ids} change={value => update('gym_ids', value)} />}
          {mode === 'plans' && <PriceRange min={draft.min_price} max={draft.max_price} change={(min_price, max_price) => { setError(''); setDraft(value => ({ ...value, min_price, max_price })); }} />}
          {mode === 'plans' && <><Choices title="Perioadă" options={[30, 90, 180, 360].map(days => [days, `${days} zile`])} values={draft.duration_days ? [draft.duration_days] : []} change={value => update('duration_days', value.at(-1))} />
            <Choices title="Interval de acces" options={Object.entries(accessLabels)} values={draft.access} change={value => update('access', value)} />
            <Copy style={styles.small}>Dimineața 06–12 · Ziua 12–17 · Seara 17–22</Copy></>}
          <Choices title="Facilități" options={facilities.map(item => [item, item])} values={draft.facilities} change={value => update('facilities', value)} />
          {mode === 'gyms' && <View style={styles.section}><Copy variant="strong">Clase de grup</Copy><Card><Row><Copy style={[styles.fill, { fontSize: 14 }]}>Doar săli cu clase de grup</Copy><Switch accessibilityLabel="Doar săli cu clase de grup" value={Boolean(draft.group_classes)} onValueChange={value => update('group_classes', value)} trackColor={{ true: color.green, false: color.line }} thumbColor={color.white} /></Row></Card></View>}
          {mode === 'gyms' && <PriceRange min={draft.min_price} max={draft.max_price} change={(min_price, max_price) => { setError(''); setDraft(value => ({ ...value, min_price, max_price })); }} />}
          <Notice message={error || preview.error} />
        </ScrollView>
        <View style={[styles.sheetFooter, { paddingBottom: Math.max(insets.bottom, 20) }]}><Button onPress={submit}>Arată {preview.loading ? '…' : preview.value?.meta?.total ?? 0} {mode === 'plans' ? 'abonamente' : 'săli'}</Button></View>
      </View>
    </View>
  </Modal>;
}
function MiniMap({ gyms, selected, select, mode, show }) {
  const [error, setError] = useState('');
  const chosen = gyms.find(gym => gym.id === selected) || gyms[0];
  const spots = [[30, 18], [72, 16], [12, 38], [86, 38]];
  const expand = () => {
    const search = encodeURIComponent(`${chosen.address || chosen.name}, ${chosen.city}`);
    void Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${search}`).catch(() => setError('Nu putem deschide harta. Încearcă din nou.'));
  };
  if (!chosen) return null;
  return <><View style={styles.map}>
    <Image source={require('../assets/explore-map.svg')} style={StyleSheet.absoluteFill} contentFit="fill" accessible={false} />
    <Copy style={styles.mapLabel}>Schemă locații</Copy>
    {gyms.slice(0, 4).map((gym, index) => <Pressable key={gym.id} accessibilityRole="button" accessibilityLabel={`Selectează ${gym.name}`} accessibilityState={{ selected: chosen.id === gym.id }} onPress={() => select(gym.id)} hitSlop={12}
      style={[styles.pin, { left: `${spots[index][0]}%`, top: `${spots[index][1]}%`, backgroundColor: chosen.id === gym.id ? color.green : color.muted, transform: [{ scale: chosen.id === gym.id ? 1.2 : 1 }] }]} />)}
    <Pressable accessibilityRole="button" accessibilityLabel="Extinde harta" onPress={expand} style={styles.expand}><Image source={require('../assets/explore-expand.svg')} style={{ width: 16, height: 16 }} accessible={false} /></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={mode === 'plans' ? `Vezi abonamentele ${chosen.name}` : `Vezi sala ${chosen.name}`} onPress={() => show(chosen)} style={({ pressed }) => [styles.mapCard, pressed && styles.pressed]}>
      {chosen.photo_url ? <Image source={{ uri: photoUrl(chosen.photo_url) }} style={styles.mapPhoto} contentFit="cover" /> : <View style={[styles.mapPhoto, { backgroundColor: color.sage }]} />}
      <View style={styles.fill}><Copy style={styles.rowTitle}>{chosen.name}</Copy><Copy style={styles.small} numberOfLines={1}>{chosen.address}</Copy><Copy style={styles.greenSmall}>{chosen.plans_count == null ? 'Vezi abonamentele' : `${chosen.plans_count} abonamente`}</Copy></View>
      <View style={styles.roundArrow}><Copy style={styles.onGreen}>›</Copy></View>
    </Pressable>
  </View><Notice message={error} /></>;
}
function PlanCard({ plan, go }) {
  return <Card style={{ gap: 6 }}>
    <Copy style={styles.small}>{plan.gym.name}</Copy><Copy style={styles.planTitle}>{plan.name}</Copy>
    <Row style={{ alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}><Copy style={styles.price}>{money(plan.price_amount / 100, plan.currency)}</Copy><Copy style={styles.small}>/ {plan.duration_days} zile</Copy></Row>
    {plan.duration_days !== 30 && <Copy style={styles.small}>{money(plan.price_per_30_days, plan.currency)} / 30 zile</Copy>}
    <Copy style={styles.small}>{accessDescription(plan)}</Copy>
    <Row style={{ marginTop: 6, gap: 16, flexWrap: 'wrap' }}>
      <Pressable accessibilityRole="button" onPress={() => go(plan.access_ends_at ? 33 : 32, { gym: plan.gym_id, plan: plan.id })} style={({ pressed }) => [styles.primaryCompact, pressed && styles.pressed]}><Copy style={styles.primaryText}>Vezi abonamentul</Copy></Pressable>
      <Pressable accessibilityRole="button" onPress={() => go(6, { gym: plan.gym_id })} style={styles.textButton}><Copy style={styles.greenText}>Vezi sala</Copy></Pressable>
    </Row>
  </Card>;
}
function GymCard({ gym, go }) {
  return <Card style={{ padding: 12 }}><Row style={{ alignItems: 'stretch' }}>
    {gym.photo_url ? <Image source={{ uri: photoUrl(gym.photo_url) }} contentFit="cover" style={styles.gymPhoto} /> : <View style={[styles.gymPhoto, { backgroundColor: color.sage }]} />}
    <View style={[styles.fill, { gap: 5 }]}><Copy style={styles.gymTitle}>{gym.name}</Copy><Copy style={styles.small}>{[gym.city, gym.area].filter(Boolean).join(' · ')}</Copy>
      <View style={[styles.wrap, { gap: 4 }]}>{gym.facilities.slice(0, 3).map(facility => <View key={facility} style={styles.facility}><Copy style={styles.facilityText}>{facility}</Copy></View>)}</View>
      <Row style={{ marginTop: 4, justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}>
        <Copy style={styles.small}>{gym.min_price_per_30_days == null ? 'Fără oferte active' : `de la ${money(gym.min_price_per_30_days, gym.currency)} / 30 zile`}</Copy>
        <Pressable accessibilityRole="button" accessibilityLabel={`Vezi sala ${gym.name}`} onPress={() => go(6, { gym: gym.id })} style={styles.primaryCompact}><Copy style={styles.primaryText}>Vezi sala</Copy></Pressable>
      </Row>
    </View>
  </Row></Card>;
}

export function Explore({ actions, go, back, params }) {
  const [mode, setMode] = useState(params.mode === 'gyms' ? 'gyms' : 'plans');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({});
  const [sheet, setSheet] = useState(Boolean(params.filters));
  const [sorting, setSorting] = useState(false);
  const [sort, setSort] = useState('price_asc');
  const [selected, setSelected] = useState(null);
  const debouncedQuery = useDebounced(query);
  const effective = mode === 'gyms' ? Object.fromEntries(Object.entries(filters).filter(([key]) => !['categories', 'duration_days', 'access'].includes(key))) : filters;
  const path = `/v1/explore/${mode}?${exploreQuery({ ...effective, q: debouncedQuery.trim(), sort, per_page: 6 })}`;
  const resource = usePagedResource(path, 'explore', { append: false });
  const loadOptions = useCallback((api, signal) => api('/v1/explore/options', { signal }).then(data), []);
  const optionResource = useResource('explore-options', loadOptions);
  const options = optionResource.value || {};
  const chips = activeChips(effective, options);
  const gyms = mode === 'gyms' ? resource.items : [...new Map(resource.items.map(plan => [plan.gym.id, plan.gym])).values()];
  const changeMode = next => { setMode(next); setSelected(null); setSorting(false); };
  return <DesignScreen number={5} actions={actions} scrollKey={`${mode}-${resource.page}`} patches={{ [headerId]: { element: <Header back={back} mode={mode} /> } }}
    refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={color.green} />}
    notice={<><Notice message={resource.error} retry={resource.retry} /><Notice message={optionResource.error} retry={optionResource.reload} /></>}>
    <View style={styles.body}>
      <Row style={{ gap: 10 }}><View style={styles.search}><Image source={require('../assets/explore-search.svg')} style={{ width: 18, height: 18 }} accessible={false} /><TextInput accessibilityLabel={mode === 'plans' ? 'Caută sală, abonament sau zonă' : 'Caută sală sau zonă'} placeholder={mode === 'plans' ? 'Caută sală, abonament sau zonă' : 'Caută sală sau zonă'} placeholderTextColor={color.muted} value={query} onChangeText={setQuery} autoCorrect={false} style={styles.searchInput} /></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Filtre" onPress={() => setSheet(true)} style={styles.filterButton}><Image source={require('../assets/explore-filter.svg')} style={{ width: 20, height: 20 }} accessible={false} />{chips.length > 0 && <View style={styles.badge}><Copy style={styles.badgeText}>{chips.length}</Copy></View>}</Pressable>
      </Row>
      <Segments options={[["plans", 'Abonamente'], ["gyms", 'Săli']]} value={mode} onChange={changeMode} />
      {!!chips.length && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {chips.map(chip => <Pressable key={`${chip.key}-${chip.value ?? ''}`} accessibilityRole="button" accessibilityLabel={`Elimină filtrul ${chip.label}`} onPress={() => setFilters(value => withoutChip(value, chip))} style={styles.activeChip}><Copy style={styles.greenSmall}>{chip.label} ×</Copy></Pressable>)}
        <Pressable accessibilityRole="button" onPress={() => setFilters({})} style={styles.textButton}><Copy style={styles.small}>Șterge tot</Copy></Pressable>
      </ScrollView>}
      {resource.loading && !resource.items.length && <ActivityIndicator color={color.green} accessibilityLabel="Se încarcă rezultatele" />}
      <MiniMap gyms={gyms} selected={selected} select={setSelected} mode={mode} show={gym => mode === 'plans' ? setFilters(value => ({ ...value, gym_ids: [gym.id] })) : go(6, { gym: gym.id })} />
      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}><Copy variant="strong">{resource.total} {mode === 'plans' ? 'abonamente' : 'săli'}</Copy><Pressable accessibilityRole="button" accessibilityLabel="Sortează rezultatele" onPress={() => setSorting(!sorting)} style={styles.textButton}><Copy style={styles.small}>Sortează: <Copy style={styles.greenSmall}>{sortLabels[sort]} ⌄</Copy></Copy></Pressable></Row>
      {sorting && <View style={styles.wrap}>{Object.entries(sortLabels).map(([value, label]) => <Chip key={value} selected={sort === value} onPress={() => setSort(value)}>{label}</Chip>)}</View>}
      {resource.items.map(item => mode === 'plans' ? <PlanCard key={item.id} plan={item} go={go} /> : <GymCard key={item.id} gym={item} go={go} />)}
      {!resource.loading && !resource.error && !resource.items.length && <><Empty title="Niciun rezultat pentru filtrele alese" detail="Încearcă altă zonă, alt preț sau elimină o parte dintre filtre." /><Button kind="secondary" onPress={() => { setFilters({}); setQuery(''); }}>Resetează căutarea</Button></>}
      <Pagination page={resource.page} lastPage={resource.lastPage} busy={resource.loading} onChange={resource.goToPage} />
      {resource.loading && resource.items.length > 0 && <ActivityIndicator color={color.green} />}
    </View>
    <FilterSheet key={`${mode}-${sheet}`} visible={sheet} close={() => setSheet(false)} mode={mode} filters={effective} apply={setFilters} options={options} query={query} />
  </DesignScreen>;
}

const styles = StyleSheet.create({
  header: { minHeight: 64, paddingHorizontal: 20, paddingVertical: 8, flexDirection: 'row', gap: 12, alignItems: 'center', borderBottomWidth: 1, borderColor: color.line, backgroundColor: color.cream },
  back: { width: 44, height: 44, borderWidth: 1, borderColor: color.line, borderRadius: 44, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: 'JakartaBold', fontSize: 18, lineHeight: 25, letterSpacing: -0.4 },
  body: { padding: 20, paddingTop: 16, paddingBottom: 28, gap: 16 },
  fill: { flex: 1, minWidth: 0 }, small: { fontSize: 12, lineHeight: 18, color: color.muted },
  search: { flex: 1, minHeight: 48, borderWidth: 1, borderColor: color.line, borderRadius: 16, backgroundColor: color.white, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, minWidth: 0, fontFamily: 'JakartaRegular', fontSize: 14, color: color.ink, minHeight: 46 },
  filterButton: { width: 48, height: 48, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  filterLine: { width: 20, height: 2, borderRadius: 2, backgroundColor: color.ink },
  badge: { position: 'absolute', right: -5, top: -6, minWidth: 22, height: 22, borderRadius: 22, borderWidth: 2, borderColor: color.cream, backgroundColor: color.green, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 11, lineHeight: 16, color: color.white, fontFamily: 'JakartaBold' },
  activeChip: { backgroundColor: color.sage, borderRadius: 30, minHeight: 40, paddingHorizontal: 14, justifyContent: 'center' },
  greenText: { color: color.green, fontFamily: 'JakartaSemiBold', fontSize: 14 },
  greenSmall: { color: color.green, fontFamily: 'JakartaSemiBold', fontSize: 12, lineHeight: 18 },
  onGreen: { color: color.white },
  map: { height: 180, borderRadius: 24, backgroundColor: color.sage, borderWidth: 1, borderColor: color.line, overflow: 'hidden' },
  mapLabel: { position: 'absolute', top: 8, left: 12, fontSize: 10, color: color.forest },
  pin: { position: 'absolute', width: 18, height: 18, borderRadius: 18, borderWidth: 3, borderColor: color.white },
  expand: { position: 'absolute', right: 10, top: 8, width: 40, height: 40, backgroundColor: color.white, borderRadius: 40, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  mapCard: { position: 'absolute', bottom: 12, left: 12, right: 12, padding: 8, borderRadius: 16, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, flexDirection: 'row', alignItems: 'center', gap: 10, boxShadow: '0px 6px 14px rgba(20,83,45,0.12)' },
  mapPhoto: { width: 48, height: 48, borderRadius: 10 }, rowTitle: { fontSize: 14, lineHeight: 20, fontFamily: 'JakartaBold' },
  roundArrow: { width: 36, height: 36, backgroundColor: color.green, borderRadius: 36, justifyContent: 'center', alignItems: 'center' },
  textButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 2 },
  primaryCompact: { minHeight: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: color.green, borderRadius: 44, paddingHorizontal: 18 },
  primaryText: { color: color.white, fontFamily: 'JakartaSemiBold', fontSize: 13 },
  planTitle: { fontFamily: 'JakartaBold', fontSize: 18, lineHeight: 26 },
  price: { fontFamily: 'JakartaExtraBold', fontSize: 28, lineHeight: 38, letterSpacing: -0.5, color: color.forest },
  gymTitle: { fontFamily: 'JakartaBold', fontSize: 16, lineHeight: 23 },
  gymPhoto: { width: 92, minHeight: 124, borderRadius: 14 },
  facility: { paddingHorizontal: 8, paddingVertical: 2, backgroundColor: color.sage, borderRadius: 20 },
  facilityText: { fontSize: 10, lineHeight: 16, fontFamily: 'JakartaSemiBold', color: color.green },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 40, borderRadius: 30, paddingHorizontal: 14, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, justifyContent: 'center' },
  chipText: { fontSize: 13, fontFamily: 'JakartaSemiBold' }, selected: { backgroundColor: color.green, borderColor: color.green },
  scrim: { flex: 1, backgroundColor: 'rgba(10,10,12,0.45)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { backgroundColor: color.cream, borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden' },
  handle: { width: 40, height: 6, backgroundColor: color.line, borderRadius: 6, alignSelf: 'center', marginTop: 10 },
  sheetHeading: { justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 8 },
  sheetTitle: { fontSize: 20, fontFamily: 'JakartaExtraBold' },
  sheetContent: { paddingHorizontal: 20, paddingBottom: 20, gap: 20 },
  sheetFooter: { borderTopWidth: 1, borderColor: color.line, backgroundColor: color.white, padding: 16 },
  section: { gap: 10 }, track: { height: 6, borderRadius: 6, backgroundColor: color.line, position: 'absolute', left: 0, right: 0 },
  thumb: { width: 28, height: 28, borderRadius: 28, borderWidth: 3, borderColor: color.green, backgroundColor: color.white, position: 'absolute', marginLeft: -14 },
  priceInput: { minHeight: 44, borderWidth: 1, borderColor: color.line, borderRadius: 12, paddingHorizontal: 12, backgroundColor: color.white, fontFamily: 'JakartaRegular', color: color.ink },
  pressed: { opacity: 0.7 },
});
