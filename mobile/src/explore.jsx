import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { data, photoUrl } from './api';
import { DesignFragment, DesignScreen } from './DesignScreen';
import { designs } from './design';
import { ExploreMap } from './ExploreMap';
import { Segments } from './progress';
import { Pagination } from './Pagination';
import { usePagedResource } from './usePagedResource';
import { useJsonResource, useResource } from './useResource';
import { accessLabels, activeChips, categoryLabels, exploreQuery, money, sortLabels, withoutChip } from './exploreData';
import { Button, Card, color, Copy, Empty, Notice, Row } from './ui';
import { MembershipPlanCard as PlanCard } from './MembershipPlanCard';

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
    <Pressable accessibilityRole="button" accessibilityLabel="Înapoi" onPress={back} style={styles.back}><Image source={require('../assets/figma/ef972f3a-8c04-4055-a82c-9bbdb53d2fab.svg')} style={{ width: 20, height: 20 }} accessible={false} /></Pressable>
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
function SortMenu({ visible, anchor, value, choose, close }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const menuWidth = Math.min(210, width - 24);
  const menuHeight = 178;
  const left = Math.max(12, Math.min((anchor?.x || 0) + (anchor?.width || 0) - menuWidth, width - menuWidth - 12));
  const below = (anchor?.y || 0) + (anchor?.height || 0) + 4;
  const top = Math.max(insets.top + 8, below + menuHeight <= height - insets.bottom - 8 ? below : (anchor?.y || 0) - menuHeight - 4);
  return <Modal visible={visible} transparent animationType="none" onRequestClose={close}>
    <View style={{ flex: 1 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Închide sortarea" onPress={close} style={StyleSheet.absoluteFill} />
      <View accessibilityViewIsModal style={[styles.sortMenu, { top, left, width: menuWidth }]}>
        <Copy style={styles.sortCaption}>Sortează după</Copy>
        {Object.entries(sortLabels).map(([key, label]) => <Pressable key={key} accessibilityRole="button" accessibilityLabel={label}
          accessibilityState={{ selected: key === value }} onPress={() => choose(key)}
          style={({ pressed }) => [styles.sortOption, key === value && styles.sortOptionSelected, pressed && styles.pressed]}>
          <Copy style={[styles.sortOptionText, key === value && styles.greenSmall]}>{label}</Copy>
          {key === value && <Copy style={{ color: color.green, fontSize: 14 }}>✓</Copy>}
        </Pressable>)}
      </View>
    </View>
  </Modal>;
}
function GymCard({ gym, go }) {
  return <Card onPress={() => go(6, { gym: gym.id })} label={`Vezi sala ${gym.name}`} style={{ padding: 8, borderRadius: 20 }}><Row style={{ gap: 10 }}>
    {gym.photo_url ? <Image source={{ uri: photoUrl(gym.photo_url) }} contentFit="cover" style={styles.gymPhoto} /> : <View style={[styles.gymPhoto, { backgroundColor: color.sage }]} />}
    <View style={[styles.fill, { gap: 2 }]}><Text numberOfLines={1} style={styles.gymTitle}>{gym.name}</Text><Text numberOfLines={1} style={{ fontSize: 10, lineHeight: 14, color: color.muted }}>{[gym.city, gym.area].filter(Boolean).join(' · ')}</Text>
      <View style={{ flexDirection: 'row', gap: 4, overflow: 'hidden' }}>{gym.facilities.slice(0, 3).map(facility => <View key={facility} style={styles.facility}><Copy style={styles.facilityText}>{facility}</Copy></View>)}</View>
      <Row style={{ justifyContent: 'space-between', gap: 4 }}>
        <Text numberOfLines={1} style={{ flex: 1, minWidth: 0, fontSize: 10, lineHeight: 16, color: color.muted }}>{gym.min_price_per_30_days == null ? 'Fără oferte active' : `de la ${money(gym.min_price_per_30_days, gym.currency)} / 30 zile`}</Text>
        <Copy style={{ fontSize: 11, lineHeight: 16, fontFamily: 'JakartaSemiBold', color: color.green }}>Vezi sala ›</Copy>
      </Row>
    </View>
  </Row></Card>;
}

export function Explore({ actions, go, back, params }) {
  const [mode, setMode] = useState(params.mode === 'gyms' ? 'gyms' : 'plans');
  const [searches, setSearches] = useState({
    plans: { query: '', filters: params.gym ? { gym_ids: [Number(params.gym)] } : {} },
    gyms: { query: '', filters: {} },
  });
  const { query, filters } = searches[mode];
  const setQuery = value => setSearches(previous => ({ ...previous, [mode]: { ...previous[mode], query: value } }));
  const setFilters = value => setSearches(previous => ({ ...previous, [mode]: { ...previous[mode], filters: typeof value === 'function' ? value(previous[mode].filters) : value } }));
  const scrollContainer = useRef(null);
  const resultsY = useRef(0);
  const pendingResultsScroll = useRef(false);
  const [sheet, setSheet] = useState(Boolean(params.filters));
  const [sorting, setSorting] = useState(false);
  const [sortAnchor, setSortAnchor] = useState(null);
  const sortButton = useRef(null);
  const [sort, setSort] = useState('price_asc');
  const debouncedQuery = useDebounced(query);
  const effective = mode === 'gyms' ? Object.fromEntries(Object.entries(filters).filter(([key]) => !['categories', 'duration_days', 'access'].includes(key))) : filters;
  const search = { ...effective, q: debouncedQuery.trim() };
  const path = `/v1/explore/${mode}?${exploreQuery({ ...search, sort, per_page: 6 })}`;
  const resource = usePagedResource(path, 'explore', { append: false });
  const mapLocations = useJsonResource(`/v1/explore/locations/${mode}?${exploreQuery(search)}`);
  const loadOptions = useCallback((api, signal) => api('/v1/explore/options', { signal }).then(data), []);
  const optionResource = useResource('explore-options', loadOptions);
  const options = optionResource.value || {};
  const chips = activeChips(effective, options);
  useEffect(() => {
    if (!pendingResultsScroll.current || resource.loading || mapLocations.loading) return;
    const frame = requestAnimationFrame(() => {
      pendingResultsScroll.current = false;
      scrollContainer.current?.scrollTo({ y: resultsY.current, animated: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [resource.loading, mapLocations.loading, path]);
  const showGymPlans = gym => {
    pendingResultsScroll.current = !(filters.gym_ids?.length === 1 && filters.gym_ids[0] === gym.id);
    setFilters(value => ({ ...value, gym_ids: [gym.id] }));
    scrollContainer.current?.scrollTo({ y: resultsY.current, animated: true });
  };
  const changeMode = next => { pendingResultsScroll.current = false; setMode(next); setSorting(false); };
  const toggleSort = () => {
    if (mode === 'gyms' || sorting) { setSorting(!sorting); return; }
    sortButton.current?.measureInWindow((x, y, width, height) => { setSortAnchor({ x, y, width, height }); setSorting(true); });
  };
  return <DesignScreen number={5} actions={actions} scrollKey={resource.page} scrollContainerRef={scrollContainer} patches={{ [headerId]: { element: <Header back={back} mode={mode} /> } }}
    refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={() => { resource.reload(); mapLocations.reload(); }} tintColor={color.green} />}
    notice={<><Notice message={resource.error} retry={resource.retry} /><Notice message={optionResource.error} retry={optionResource.reload} /></>}>
    <View style={styles.body}>
      <Segments options={[["plans", 'Abonamente'], ["gyms", 'Săli']]} value={mode} onChange={changeMode} />
      <Row style={{ gap: 10 }}><View style={styles.search}><Image source={require('../assets/explore-search.svg')} style={{ width: 18, height: 18 }} accessible={false} /><TextInput accessibilityLabel={mode === 'plans' ? 'Caută sală, abonament sau zonă' : 'Caută sală sau zonă'} placeholder={mode === 'plans' ? 'Caută sală, abonament sau zonă' : 'Caută sală sau zonă'} placeholderTextColor={color.muted} value={query} onChangeText={setQuery} autoCorrect={false} style={styles.searchInput} /></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Filtre" onPress={() => setSheet(true)} style={styles.filterButton}><Image source={require('../assets/explore-filter.svg')} style={{ width: 20, height: 20 }} accessible={false} />{chips.length > 0 && <View style={styles.badge}><Copy style={styles.badgeText}>{chips.length}</Copy></View>}</Pressable>
      </Row>
      {!!chips.length && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {chips.map(chip => <Pressable key={`${chip.key}-${chip.value ?? ''}`} accessibilityRole="button" accessibilityLabel={`Elimină filtrul ${chip.label}`} onPress={() => setFilters(value => withoutChip(value, chip))} style={styles.activeChip}><Copy style={styles.greenSmall}>{chip.label} ×</Copy></Pressable>)}
        <Pressable accessibilityRole="button" onPress={() => setFilters({})} style={styles.textButton}><Copy style={styles.small}>Șterge tot</Copy></Pressable>
      </ScrollView>}
      {resource.loading && !resource.items.length && <ActivityIndicator color={color.green} accessibilityLabel="Se încarcă rezultatele" />}
      <ExploreMap locations={mapLocations.value || []} mode={mode} loading={mapLocations.loading || Boolean(mapLocations.error)}
        openGym={gym => go(6, { gym: gym.id })}
        show={gym => mode === 'plans' ? showGymPlans(gym) : go(6, { gym: gym.id })} />
      <Notice message={mapLocations.error} retry={mapLocations.reload} />
      <View onLayout={event => { resultsY.current = event.nativeEvent.layout.y; }}><Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}>
        <Copy variant="strong">{resource.loading ? 'Se actualizează…' : `${resource.total} ${mode === 'plans' ? 'abonamente' : 'săli'}`}</Copy>
        <Pressable ref={sortButton} accessibilityRole="button" accessibilityLabel="Sortează rezultatele" accessibilityState={{ expanded: sorting }} onPress={toggleSort} style={styles.textButton}>
          {mode === 'plans' ? <Row style={{ gap: 5 }}><Copy style={styles.greenSmall}>{sortLabels[sort]}</Copy><Image source={require('../assets/figma/f5577092-5ece-4e25-bac6-d6f5f858d60d.svg')} style={{ width: 14, height: 14, transform: [{ rotate: sorting ? '-90deg' : '90deg' }] }} accessible={false} /></Row> :
            <Copy style={styles.small}>Sortează: <Copy style={styles.greenSmall}>{sortLabels[sort]} ⌄</Copy></Copy>}
        </Pressable>
      </Row></View>
      {sorting && mode === 'gyms' && <View style={styles.wrap}>{Object.entries(sortLabels).map(([value, label]) => <Chip key={value} selected={sort === value} onPress={() => setSort(value)}>{label}</Chip>)}</View>}
      {resource.items.map(item => mode === 'plans' ? <PlanCard key={item.id} plan={item} go={go} /> : <GymCard key={item.id} gym={item} go={go} />)}
      {!resource.loading && !resource.error && !resource.items.length && <><Empty title="Niciun rezultat pentru filtrele alese" detail="Încearcă altă zonă, alt preț sau elimină o parte dintre filtre." /><Button kind="secondary" onPress={() => { setFilters({}); setQuery(''); }}>Resetează căutarea</Button></>}
      <Pagination page={resource.page} lastPage={resource.lastPage} busy={resource.loading} onChange={resource.goToPage} />
      {resource.loading && resource.items.length > 0 && <ActivityIndicator color={color.green} />}
    </View>
    <FilterSheet key={`${mode}-${sheet}`} visible={sheet} close={() => setSheet(false)} mode={mode} filters={effective} apply={setFilters} options={options} query={query} />
    <SortMenu visible={sorting && mode === 'plans'} anchor={sortAnchor} value={sort} choose={value => { setSort(value); setSorting(false); }} close={() => setSorting(false)} />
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
  textButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 2 },
  primaryCompact: { minHeight: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: color.green, borderRadius: 44, paddingHorizontal: 18 },
  primaryText: { color: color.white, fontFamily: 'JakartaSemiBold', fontSize: 13 },
  planCard: { padding: 12, borderRadius: 24, minHeight: 84 },
  planPhoto: { width: 52, height: 56, borderRadius: 15 },
  photoPlaceholder: { backgroundColor: color.sage, alignItems: 'center', justifyContent: 'center' },
  planTitle: { fontFamily: 'JakartaBold', fontSize: 14, lineHeight: 21, color: color.ink },
  price: { fontFamily: 'JakartaExtraBold', fontSize: 16, lineHeight: 24, color: color.green, flexShrink: 0, maxWidth: 100 },
  sortMenu: { position: 'absolute', backgroundColor: color.white, borderWidth: 1, borderColor: color.line, borderRadius: 14, padding: 6, boxShadow: '0px 8px 24px rgba(20,53,35,0.14)' },
  sortCaption: { fontSize: 10, lineHeight: 16, color: color.muted, paddingHorizontal: 8, paddingVertical: 5 },
  sortOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 8, minHeight: 44, borderRadius: 8 },
  sortOptionSelected: { backgroundColor: '#f2f7f2' },
  sortOptionText: { fontFamily: 'JakartaRegular', fontSize: 12, lineHeight: 18, color: color.ink },
  gymTitle: { fontFamily: 'JakartaBold', fontSize: 14, lineHeight: 20, color: color.ink },
  gymPhoto: { width: 56, height: 64, borderRadius: 12 },
  facility: { paddingHorizontal: 6, paddingVertical: 1, backgroundColor: color.sage, borderRadius: 20 },
  facilityText: { fontSize: 9, lineHeight: 13, fontFamily: 'JakartaSemiBold', color: color.green },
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
