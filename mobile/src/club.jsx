import { useCallback, useMemo, useRef, useState } from 'react';
import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { ActivityIndicator, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { allPages, data, photoUrl } from './api';
import { eligibleMembership, membershipIsCurrent, sessionAvailability } from './bookingEligibility';
import { DesignFragment, DesignScreen } from './DesignScreen';
import { useBookings, useJsonResource, useResource } from './useResource';
import { useClock } from './useClock';
import { classWeek, classScheduleMessage } from './classScheduleData';
import { classBenefits, trainerName, trainerWeekSchedule } from './trainerData';
import { membershipAccessLabel, membershipThemeIndex } from './membershipDisplay';
import { GymDetail, WeeklySchedule } from './gymDetail';
import { useSession } from './session';
import { useClassArtwork } from './ClassArtwork';
import { Body, Button, Card, color, Copy, Empty, Entry, FilterBar, Notice, Photo, Row, Tag } from './ui';

const gymPath = id => `/v1/gyms/${id}`;
const occupancyPath = id => `${gymPath(id)}/occupancy`;
const membershipsPath = '/v1/memberships?per_page=100';
const membershipStatus = { active: 'Activ', expired: 'Expirat', scheduled: 'Programat', cancelled: 'Anulat' };
const days = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];
const isoDays = [...days.slice(1), days[0]];
const onWhite = { color: color.white };
const membershipThemes = [
  { from: color.forest, background: require('../assets/membership-green.svg') },
  { from: '#c2410c', background: require('../assets/membership-orange.svg') },
  { from: '#115e59', background: require('../assets/membership-teal.svg') },
  { from: '#1e40af', background: require('../assets/membership-blue.svg') },
  { from: '#6b21a8', background: require('../assets/membership-purple.svg') },
  { from: '#92400e', background: require('../assets/membership-brown.svg') },
];
const membershipClock = { uri: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none" stroke="#fff" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>')}` };
const panel = element => ({ element });
const classTime = (value, timeZone) => new Date(value).toLocaleTimeString('ro-RO', {
  hour: '2-digit', minute: '2-digit', ...(timeZone ? { timeZone } : {}),
});

function dateKey(date, timeZone) {
  const parts = new Intl.DateTimeFormat('ro-RO', {
    year: 'numeric', month: '2-digit', day: '2-digit', ...(timeZone ? { timeZone } : {}),
  }).formatToParts(date);
  const at = type => parts.find(part => part.type === type).value;
  return `${at('year')}-${at('month')}-${at('day')}`;
}

function dayAt(key, offset) {
  const date = new Date(key + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return date;
}

function dateLabel(value, timeZone) {
  return value ? new Date(value).toLocaleDateString('ro-RO', {
    day: 'numeric', month: 'short', year: 'numeric', ...(timeZone ? { timeZone } : {}),
  }) : '—';
}

function price(plan) {
  return new Intl.NumberFormat('ro-RO', { style: 'currency', currency: plan.currency || 'MDL' })
    .format(Number(plan.price_amount) / 100);
}

function classDetail(record, timeZone) {
  if (!record) return '';
  return `${classTime(record.starts_at, timeZone)} – ${classTime(record.ends_at, timeZone)}`;
}

function useClubFrame(resource, notice) {
  return {
    notice: <Notice message={resource.error || notice} retry={resource.error ? resource.reload : undefined} />,
    refreshControl: <RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={color.green} />,
  };
}

function useGymOccupancy(gymId) {
  const resource = useJsonResource(gymId ? occupancyPath(gymId) : null);
  const { reload } = resource;
  useFocusEffect(useCallback(() => {
    if (!gymId) return;
    const timer = setInterval(reload, 10_000);
    return () => clearInterval(timer);
  }, [gymId, reload]));
  return resource;
}

function ClubScreen({ number, actions, patches, frame, children, compact }) {
  const screenPatches = number === 1 || number === 29 ? { ...patches, '115:2322': false } : patches;
  return <DesignScreen number={number} actions={actions} patches={screenPatches} compact={compact} {...frame}>{children}</DesignScreen>;
}

function MembershipBackground({ theme }) {
  return <Image accessible={false} pointerEvents="none" source={theme.background} contentFit="fill" style={StyleSheet.absoluteFill} />;
}

function MembershipAction({ children, label, onPress, style }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={({ pressed }) => [{ minHeight: 48, minWidth: 0, borderRadius: 999, borderWidth: 1,
      borderColor: '#ffffff40', backgroundColor: '#ffffff20', paddingHorizontal: 12, paddingVertical: 10,
      alignItems: 'center', justifyContent: 'center' }, style, pressed && { opacity: 0.7 }]}>
    <Copy style={{ color: color.white, fontSize: 13, lineHeight: 20, fontFamily: 'JakartaSemiBold', textAlign: 'center' }}>{children}</Copy>
  </Pressable>;
}

function MembershipCard({ membership, selected, go, allowSelection, choose }) {
  const gym = membership.gym;
  const active = membership.status === 'active';
  const foreground = onWhite;
  const theme = membershipThemes[membershipThemeIndex(membership)];
  return <Card tone="green" style={{ backgroundColor: theme.from, borderColor: theme.from, overflow: 'hidden' }}>
    <MembershipBackground theme={theme} />
    <Row><Tag>{selected ? 'Selectat curent' : membershipStatus[membership.status] || membership.status}</Tag></Row>
    <Copy variant="title" style={foreground}>{gym.name}</Copy>
    <Copy style={foreground}>{membership.plan_name}</Copy>
    <Copy style={foreground}>Valabil până la {dateLabel(membership.ends_at)}</Copy>
    <Copy style={foreground}>{membership.access_ends_at ? `Acces până la ${membership.access_ends_at}` : 'Acces în programul sălii'}</Copy>
    <View style={{ gap: 8, marginTop: 8 }}>
      <MembershipAction label={`Detalii abonament ${gym.name}`} onPress={() => go(32, { membership: membership.id })}>Detalii abonament</MembershipAction>
      <Row style={{ gap: 8, alignItems: 'stretch' }}>
        <MembershipAction label={`Detalii sală ${gym.name}`} onPress={() => go(6, { gym: gym.id })} style={{ flex: 1 }}>Sală</MembershipAction>
        <MembershipAction label={`Orar clase ${gym.name}`} onPress={() => go(3, { gym: gym.id })} style={{ flex: 1 }}>Orar clase</MembershipAction>
      </Row>
    </View>
    {allowSelection && active && !selected && <Button kind="secondary" onPress={choose}>Selectează acest abonament</Button>}
  </Card>;
}

function MembershipSwitchCard({ membership, selected, go, choose, now }) {
  const theme = membershipThemes[membershipThemeIndex(membership)];
  const daysRemaining = Math.max(0, Math.ceil((Date.parse(membership.ends_at) - now) / 86400000));
  const secondary = { color: '#ffffffbf', fontSize: 12, lineHeight: 18 };
  return <View style={{ borderRadius: 28, borderWidth: 2, borderColor: selected ? '#10b981' : 'transparent', padding: 3 }}>
    <View style={{ backgroundColor: theme.from, borderRadius: 24, overflow: 'hidden', padding: 20, gap: 16,
      boxShadow: '0px 14px 30px -16px rgba(20,83,45,0.5)' }}>
      <MembershipBackground theme={theme} />
      <View style={{ gap: 4 }}>
        <Row style={{ justifyContent: 'space-between', gap: 8 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Detalii abonament ${membership.gym.name}`} onPress={() => go(32, { membership: membership.id })}
            style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
            <Copy style={{ fontFamily: 'JakartaExtraBold', fontSize: 23, lineHeight: 30, letterSpacing: -0.5, color: color.white }}>{membership.gym.name} <Copy style={{ color: '#ffffffb3', fontSize: 23 }}>›</Copy></Copy>
          </Pressable>
          {selected && <View accessibilityLabel="Sala selectată" style={{ width: 32, height: 32, borderRadius: 32, borderWidth: 2, borderColor: color.white, backgroundColor: '#10b981', alignItems: 'center', justifyContent: 'center' }}><Copy style={{ color: color.white, fontFamily: 'JakartaBold', fontSize: 17 }}>✓</Copy></View>}
        </Row>
        <Copy style={{ fontSize: 14, lineHeight: 21, color: '#ffffffbf', fontFamily: 'JakartaMedium' }}>{membership.plan_name.replace(' — ', ' · ')}</Copy>
      </View>
      <Row style={{ borderTopWidth: 1, borderColor: '#ffffff33', paddingTop: 14, gap: 0, alignItems: 'stretch' }}>
        <View style={{ flex: 1, gap: 3 }}><Copy style={secondary}>Expiră</Copy><Copy variant="strong" style={{ color: color.white, fontSize: 16 }}>{dateLabel(membership.ends_at, membership.gym.timezone)}</Copy></View>
        <View style={{ flex: 1, gap: 3, borderLeftWidth: 1, borderColor: '#ffffff40', paddingLeft: 16 }}><Copy style={secondary}>Zile rămase</Copy><Copy variant="strong" style={{ color: color.white, fontSize: 16 }}>{daysRemaining} {daysRemaining === 1 ? 'zi' : 'zile'}</Copy></View>
      </Row>
      <Row style={{ gap: 6, alignItems: 'flex-start' }}>
        <Image accessible={false} source={membershipClock} style={{ width: 15, height: 15, marginTop: 2 }} />
        <Copy style={{ flex: 1, minWidth: 0, fontSize: 12, lineHeight: 19, color: '#ffffffd9' }}>{membershipAccessLabel(membership)}</Copy>
      </Row>
      <Row style={{ gap: 8, alignItems: 'stretch' }}>
        <MembershipAction label={`Detalii sală ${membership.gym.name}`} onPress={() => go(6, { gym: membership.gym.id })} style={{ flex: 1 }}>Sală</MembershipAction>
        <MembershipAction label={`Orar clase ${membership.gym.name}`} onPress={() => go(3, { gym: membership.gym.id })} style={{ flex: 1 }}>Orar clase</MembershipAction>
      </Row>
      {!selected && <Pressable accessibilityRole="button" accessibilityLabel={`Folosește acest abonament la ${membership.gym.name}`} onPress={choose}
        style={({ pressed }) => ({ minHeight: 44, borderRadius: 999, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.8 : 1 })}>
        <Copy style={{ fontFamily: 'JakartaBold', fontSize: 14, color: theme.from }}>Folosește acest abonament</Copy>
      </Pressable>}
    </View>
  </View>;
}

export function Home({ actions, go }) {
  const { activeGym, user } = useSession();
  const now = useClock();
  const loader = useCallback((api, signal) => allPages(api, membershipsPath, signal), []);
  const resource = useResource('my-memberships', loader);
  const frame = useClubFrame(resource);
  const memberships = resource.value || [];
  const current = memberships.find(m => m.gym.id === activeGym && m.status === 'active') ||
    memberships.find(m => m.status === 'active');
  const daysRemaining = current ? Math.max(0, Math.ceil((Date.parse(current.ends_at) - now) / 86400000)) : 0;
  const expired = memberships.find(m => m.status === 'expired');
  const gymId = current?.gym.id;
  const currentGym = useJsonResource(gymId ? gymPath(gymId) : null).value;
  const occupancy = useGymOccupancy(gymId);

  if (resource.value === null) {
    return <ClubScreen number={1} actions={actions} frame={frame} compact>
      <View style={{ minHeight: 260, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        {resource.loading && <>
          <ActivityIndicator color={color.green} size="large" accessibilityLabel="Se încarcă pagina Acasă" />
          <Copy variant="small">Se încarcă…</Copy>
        </>}
      </View>
    </ClubScreen>;
  }

  if (!current) {
    const patches = {
      '131:5741': 'Acasă',
      '132:6681': { style: { minHeight: 0, paddingBottom: 16 } },
      '132:6682': `Bun venit, ${user.name.split(' ')[0]}`,
      '132:6700': panel(<View style={{ width: '100%', gap: 10 }}>
        {expired && <Entry title="Abonament expirat" detail={expired.gym.name} onPress={() => go(30, { membership: expired.id })} />}
        <Button kind="secondary" onPress={() => go(2)}>Abonamentele mele</Button>
        <Button onPress={() => go(5)}>Explorează sălile și abonamentele</Button>
      </View>),
    };
    const homeActions = (node, label) => label.startsWith('Începe un antrenament')
      ? { press: () => go(8), label: 'Începe un antrenament' }
      : actions(node, label);
    return <ClubScreen number={29} actions={homeActions} frame={frame} patches={patches} compact />;
  }

  const weekday = currentGym ? dayAt(dateKey(new Date(now), currentGym.timezone), 0).getUTCDay() || 7 : 0;
  const hours = currentGym?.opening_hours?.find(hour => hour.day_of_week === weekday);
  const cutoff = current.access_ends_at && hours?.closes_at
    ? [current.access_ends_at, hours.closes_at].sort()[0] : hours?.closes_at;
  const allowed = hours && !hours.is_closed && current.allowed_days?.includes(weekday) && hours.opens_at < cutoff;
  const interval = allowed ? `${hours.opens_at} – ${cutoff}` : 'Verifică detaliile abonamentului';
  const currentTime = currentGym ? classTime(now, currentGym.timezone) : '';
  const theme = membershipThemes[membershipThemeIndex(current)];
  const percentage = occupancy.value?.percentage ?? 0;
  const occupancyColor = percentage < 50 ? color.green : percentage < 75 ? '#d97706' : color.red;
  const patches = {
    '113:1681': { style: { height: undefined } },
    '113:1693': { style: { flexGrow: 0, flexBasis: 'auto' } },
    '113:1694': { style: { paddingBottom: 16 } },
    '113:1706': { style: { backgroundColor: theme.from, experimental_backgroundImage: undefined, height: undefined, padding: 20, width: '100%' } },
    '113:1707': panel(<MembershipBackground theme={theme} />),
    '113:1711': { style: { position: 'relative', left: undefined, top: undefined, width: '100%' } },
    '113:1717': { style: { width: '100%' } },
    '113:1718': { style: { flexGrow: 1, flexShrink: 1, minWidth: 0 } },
    '113:1724': { style: { height: undefined, width: '100%' } },
    '113:1701': user.name.split(' ')[0],
    '113:1696': false,
    '113:1719': { text: current.gym.name, style: { width: '100%' } },
    '113:1725': current.plan_name,
    '113:1732': dateLabel(current.ends_at, currentGym?.timezone),
    '113:1737': `${daysRemaining} zile`,
    '113:1748': { style: { height: undefined, width: '100%' } },
    '113:1749': interval,
    '113:1753': allowed && currentTime >= hours.opens_at && currentTime < cutoff ? 'Deschis acum' : 'Acces conform programului',
    '113:1766': panel(<View accessibilityRole="progressbar" accessibilityLabel="Ocupare sală"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={occupancy.value ? percentage : undefined}
      style={{ width: '100%', height: 6, borderRadius: 999, backgroundColor: color.line, overflow: 'hidden' }}>
      <View style={{ width: `${percentage}%`, height: '100%', borderRadius: 999, backgroundColor: occupancyColor }} />
    </View>),
    '113:1771': 'Program clase',
    '113:1774': panel(<View style={{ width: '100%', gap: 16 }}><Entry title="Vezi clasele disponibile" detail={current.gym.name} onPress={() => go(3, { gym: current.gym.id })} /><Button kind="secondary" onPress={() => go(5)}>Explorează sălile și abonamentele</Button></View>),
  };
  const homeActions = (node, label) => {
    if (node.id === '113:1719') return { press: () => go(32, { membership: current.id }), label: 'Detalii abonament' };
    if (node.id === '113:1738') return { press: () => go(7, { gym: gymId }), label: 'Acces la sală' };
    return actions(node, label);
  };
  return <ClubScreen number={1} actions={homeActions} patches={patches} frame={frame} compact />;
}

export function GymAccess({ actions, back, params }) {
  const { gym } = params;
  const { api } = useSession();
  const occupancy = useGymOccupancy(gym);
  const location = useJsonResource(gym ? gymPath(gym) : null);
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const inside = occupancy.value?.is_inside;
  const frame = useClubFrame(occupancy.error ? occupancy : location.error ? location : occupancy, error);

  const updateVisit = async () => {
    if (inside == null || occupancy.loading || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await api(`${gymPath(gym)}/visit`, { method: inside ? 'DELETE' : 'POST' });
    } catch (failure) {
      setError(failure.message);
    } finally {
      occupancy.reload();
      submitting.current = false;
      setBusy(false);
    }
  };

  return <ClubScreen number={7} actions={actions} frame={frame} compact>
    <Body>
      <Row>
        <Pressable accessibilityRole="button" accessibilityLabel="Înapoi" onPress={back}
          style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: color.line,
            backgroundColor: color.white, alignItems: 'center', justifyContent: 'center' }}>
          <Image source={require('../assets/figma/ef972f3a-8c04-4055-a82c-9bbdb53d2fab.svg')}
            style={{ width: 20, height: 20 }} tintColor={color.green} accessible={false} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Copy variant="heading">Acces la sală</Copy>
          {location.value && <Copy variant="small">{location.value.name}</Copy>}
        </View>
      </Row>
      {gym ? <Card style={{ gap: 16 }}>
        <View style={{ alignSelf: 'center' }}>
          <DesignFragment number={7} id="113:2420" />
        </View>
        {inside && <Copy variant="strong" style={{ textAlign: 'center' }}>Ești în sală</Copy>}
        <Button kind={inside ? 'secondary' : 'primary'} busy={busy || occupancy.loading}
          onPress={occupancy.error ? occupancy.reload : updateVisit}>
          {occupancy.error ? 'Încearcă din nou' : inside ? 'Ieși din sală' : 'Intră în sală'}
        </Button>
      </Card> : <Empty title="Alege o sală din pagina Acasă" />}
    </Body>
  </ClubScreen>;
}

export function Memberships({ number, actions, go, back }) {
  const { activeGym, setActiveGym } = useSession();
  const now = useClock();
  const load = useCallback((api, signal) => allPages(api, membershipsPath, signal), []);
  const resource = useResource('my-memberships', load);
  const frame = useClubFrame(resource);
  const memberships = resource.value || [];
  const activeMemberships = memberships.filter(membership => membershipIsCurrent(membership, now));
  const selected = activeMemberships.find(m => m.gym.id === activeGym) || activeMemberships[0];
  if (number === 31) {
    return <ClubScreen number={31} actions={actions} frame={frame} compact>
      <Body>
        {resource.value === null ? (resource.loading ? <ActivityIndicator color={color.green} accessibilityLabel="Se încarcă abonamentele" /> : null) :
          <Copy style={{ color: color.muted, fontSize: 14, lineHeight: 21 }}>{activeMemberships.length ? `Ai ${activeMemberships.length} ${activeMemberships.length === 1 ? 'abonament activ' : 'abonamente active'}. Alege cu care lucrezi acum.` : 'Nu ai încă abonamente active.'}</Copy>}
        {activeMemberships.map(membership => <MembershipSwitchCard key={membership.id} membership={membership}
          selected={membership.id === selected?.id} go={go} now={now} choose={() => { setActiveGym(membership.gym.id); back(); }} />)}
        <Button kind="secondary" onPress={() => go(5)}>+ Adaugă abonament</Button>
      </Body>
    </ClubScreen>;
  }
  return <ClubScreen number={number} actions={actions} frame={frame}>
    <Body>
      {memberships.map(membership => <MembershipCard key={membership.id} membership={membership} go={go}
        selected={membership.id === selected?.id} allowSelection choose={() => {
          setActiveGym(membership.gym.id);
          if (number === 31) back();
        }} />)}
      {!memberships.length && !resource.loading && !resource.error && <Empty title="Nu ai încă abonamente" />}
      <Button kind="secondary" onPress={() => go(5)}>Vezi oferte</Button>
    </Body>
  </ClubScreen>;
}

export function Gym(props) {
  return <GymDetail {...props} />;
}

export function Classes(props) {
  return props.params.source === 'explore' ? <ExploreSchedule {...props} /> : <MemberClasses {...props} />;
}

function ExploreSchedule({ actions, params }) {
  const gym = useJsonResource(gymPath(params.gym));
  return <ClubScreen number={3} actions={actions} frame={useClubFrame(gym)} compact patches={{ '113:1973': gym.value?.name || 'Program săptămânal' }}>
    <Body>{gym.value ? <WeeklySchedule schedule={gym.value.weekly_schedule} /> : <Copy variant="small">Se încarcă orarul…</Copy>}</Body>
  </ClubScreen>;
}
function MemberClasses({ actions, go, params }) {
  const { activeGym, setActiveGym } = useSession();
  const now = useClock();
  const [choosingGym, setChoosingGym] = useState(false);
  const [pickedGym, setPickedGym] = useState(null);
  const [pickedDay, setPickedDay] = useState(params.date || null);
  const [weekOffset, setWeekOffset] = useState(0);
  const memberships = useJsonResource(membershipsPath, true);
  const bookings = useBookings();
  const memberGyms = [...new Map((memberships.value || []).filter(record => membershipIsCurrent(record, now))
    .map(record => [String(record.gym.id), record.gym])).values()];
  const requestedGym = pickedGym || params.gym || activeGym;
  const gymId = memberGyms.find(record => String(record.id) === String(requestedGym))?.id || memberGyms[0]?.id;
  const gym = useJsonResource(gymId ? gymPath(gymId) : null);
  const timezone = gym.value?.timezone;
  const today = dateKey(new Date(now), timezone);
  const { monday, selected, offset } = classWeek(today, weekOffset, pickedDay);
  const resource = useJsonResource(timezone ? gymPath(gymId) + `/training-sessions?week=${monday}&per_page=100` : null, true);
  const frame = useClubFrame(resource.error ? resource : memberships.error ? memberships : gym.error ? gym : resource);
  const sessions = (resource.value || []).map(record => ({ ...record, localDate: dateKey(new Date(record.starts_at), timezone) }));
  const selectedSessions = sessions.filter(record => record.localDate === selected);
  const emptyMessage = classScheduleMessage({ loading: resource.loading, error: resource.error, hasGym: Boolean(gym.value), offset, sessions, selected });
  const ratio = Math.min(useWindowDimensions().width, 440) / 393;
  const patches = {
    '113:1964': { style: { height: undefined } },
    '113:1973': gym.value?.name || 'Abonamentele mele',
    '113:1979': { style: { flexGrow: 0, flexBasis: 'auto' } },
    '113:1980': { style: { paddingBottom: 20 } },
    '113:1981': panel(<View style={{ width: '100%', gap: 10 }}>
      <Entry title="Rezervările mele" onPress={() => go(14)} />
      <Row style={{ justifyContent: 'space-between', gap: 8 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Săptămâna curentă" disabled={offset === 0} onPress={() => { setWeekOffset(0); setPickedDay(null); }} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: offset === 0 ? 0.3 : 1 }}><Copy style={{ color: color.green, fontSize: 22 }}>‹</Copy></Pressable>
        <View style={{ flex: 1, alignItems: 'center', gap: 2 }}><Copy variant="strong" style={{ fontSize: 13 }}>{offset === 0 ? 'Săptămâna curentă' : 'Săptămâna următoare'}</Copy><Copy variant="small">{dateLabel(monday + 'T12:00:00Z', 'UTC')} – {dateLabel(dayAt(monday, 6), 'UTC')}</Copy></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Săptămâna următoare" disabled={offset === 1} onPress={() => { setWeekOffset(1); setPickedDay(null); }} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: offset === 1 ? 0.3 : 1 }}><Copy style={{ color: color.green, fontSize: 22 }}>›</Copy></Pressable>
      </Row>
      <View style={{ flexDirection: 'row', gap: 4 * ratio }}>
      {Array.from({ length: 7 }, (_, index) => {
        const date = dayAt(monday, index);
        const key = date.toISOString().slice(0, 10);
        const active = key === selected;
        return <Pressable key={key} accessibilityRole="button"
          accessibilityLabel={date.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', timeZone: 'UTC' })}
          accessibilityState={{ selected: active }} onPress={() => setPickedDay(key)}
          style={({ pressed }) => ({
            flex: 1, minWidth: 0, height: 46 * ratio, alignItems: 'center', justifyContent: 'center',
            borderRadius: 14 * ratio, borderWidth: active ? 0 : 1, borderColor: color.line,
            backgroundColor: active ? color.green : color.white, opacity: pressed ? 0.7 : 1,
            boxShadow: active ? '0px 6px 7px rgba(20,83,45,0.35)' : undefined,
          })}>
          <Copy style={{ fontSize: 10 * ratio, lineHeight: 15 * ratio, fontFamily: 'JakartaSemiBold',
            color: active ? '#ffffffcc' : color.muted }}>{days[date.getUTCDay()]}</Copy>
          <Copy style={{ fontSize: 13 * ratio, lineHeight: 19 * ratio, fontFamily: 'JakartaBold',
            color: active ? color.white : color.ink }}>{date.getUTCDate()}</Copy>
        </Pressable>;
      })}
      </View>
    </View>),
    '113:2000': panel(<View style={{ width: '100%', paddingTop: 16 * ratio, gap: 10 * ratio }}>
      {selectedSessions.map(record => {
        const duration = Math.round((Date.parse(record.ends_at) - Date.parse(record.starts_at)) / 60000);
        const availability = sessionAvailability({ ...record, is_booked: bookings.hasSession(record.id) },
          eligibleMembership(memberships.value || [], gym.value, record, now), now);
        const muted = ['ended', 'started', 'cancelled', 'full'].includes(availability.state);
        const badgeColor = muted ? color.muted : color.green;
        const showAvailabilityDot = availability.state === 'available' && Number.isFinite(record.remaining_spots);
        return <DesignFragment key={record.id} number={3} id="113:2002"
          patches={{
            '113:2005': panel(<Copy style={{ fontSize: 13 * ratio, lineHeight: 19.5 * ratio, fontFamily: 'JakartaBold', color: muted ? color.muted : color.green }}>
              {classDetail(record, timezone)} <Copy style={{ fontSize: 13 * ratio, fontFamily: 'JakartaMedium', color: color.muted }}>({duration} min)</Copy>
            </Copy>),
            '113:2003': { style: { flexWrap: 'wrap', gap: 6 } },
            '113:2004': { style: { flexGrow: 1, flexShrink: 1, minWidth: 0 } },
            '113:2006': panel(<View style={{ maxWidth: '100%', flexShrink: 0, alignSelf: 'center',
              paddingHorizontal: 10 * ratio, paddingVertical: 4 * ratio, borderRadius: 999,
              paddingLeft: (showAvailabilityDot ? 22 : 10) * ratio,
              backgroundColor: muted ? color.line : availability.state === 'available' && record.capacity !== null ? color.mint : color.sage }}>
              {showAvailabilityDot && <View style={{ position: 'absolute', left: 10 * ratio, top: '50%', marginTop: -3 * ratio,
                width: 6 * ratio, height: 6 * ratio, borderRadius: 999, backgroundColor: '#10b981' }} />}
              <Copy style={{ fontSize: 11 * ratio, lineHeight: 18 * ratio, fontFamily: 'JakartaBold',
                color: badgeColor, textAlign: 'center' }}>{availability.badge}</Copy>
            </View>),
            '113:2009': { style: { height: undefined, minHeight: 52 } },
            '113:2010': panel(<View style={{ width: 44 * ratio, height: 44 * ratio, borderRadius: 22 * ratio,
              backgroundColor: color.sage, alignItems: 'center', justifyContent: 'center' }}>
              <Copy variant="strong" style={{ color: color.forest }}>{record.name.trim().slice(0, 1)}</Copy>
            </View>),
            '113:2012': { style: { height: undefined } },
            '113:2013': { text: record.name, style: { color: muted ? color.muted : color.ink, fontSize: 16 } },
            '113:2014': { style: { height: undefined } },
            '113:2015': { text: availability.reason || trainerName(record) || gym.value?.name || '',
              style: { color: availability.state === 'restricted' ? '#d97706' : color.muted } },
            '113:2016': panel(<View
              style={{ height: 44 * ratio, paddingHorizontal: (availability.canBook ? 20 : 16) * ratio,
                borderRadius: 100, alignItems: 'center', justifyContent: 'center',
                backgroundColor: availability.canBook ? color.green : color.line }}>
              <Copy style={{ fontSize: (availability.canBook ? 14 : 13) * ratio, fontFamily: 'JakartaSemiBold',
                color: availability.canBook ? color.white : color.muted }}>{availability.button}</Copy>
            </View>),
          }}
          actions={node => node.id === '113:2002' ? {
            press: () => go(4, { gym: gymId, session: record.id, timezone, source: 'membership' }), label: `Vezi detaliile clasei ${record.name}`,
          } : undefined} />;
      })}
      {!memberships.loading && !memberships.error && !memberGyms.length && <Copy variant="small">Ai nevoie de un abonament activ pentru a accesa ședințele disponibile.</Copy>}
      {emptyMessage && <Copy variant="small" style={{ textAlign: 'center', paddingVertical: 24 }}>{emptyMessage}</Copy>}
    </View>),
  };
  const scheduleActions = (node, label) => {
    if (node.id === '113:1969') return { press: () => setChoosingGym(true), label: 'Schimbă sala' };
    return actions(node, label);
  };
  return <>
    <ClubScreen number={3} actions={scheduleActions} frame={frame} patches={patches} compact />
    <Modal visible={choosingGym} transparent animationType="fade" onRequestClose={() => setChoosingGym(false)}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#0f1f1766' }}>
        <View style={{ backgroundColor: color.cream, borderTopLeftRadius: 32, borderTopRightRadius: 32,
          padding: 20, gap: 12, maxHeight: '70%' }}>
          <Copy variant="heading">Alege sala</Copy>
          <ScrollView>{memberGyms.map(record => <View key={record.id} style={{ marginBottom: 10 }}>
            <Entry title={record.name} detail={record.city} onPress={() => {
              setPickedGym(record.id); setActiveGym(record.id); setPickedDay(null); setWeekOffset(0); setChoosingGym(false);
            }} />
          </View>)}</ScrollView>
          <Button kind="secondary" onPress={() => setChoosingGym(false)}>Renunță</Button>
        </View>
      </View>
    </Modal>
  </>;
}


export function ClassDetail({ actions, go, params }) {
  const { gym, session } = params;
  const artwork = useClassArtwork();
  const { api, invalidateBookings } = useSession();
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const memberships = useJsonResource(membershipsPath, true);
  const bookings = useBookings();
  const gymResource = useJsonResource(gym ? gymPath(gym) : null);
  const timezone = gymResource.value?.timezone || params.timezone;
  const now = useClock();
  const sessionPath = `${gymPath(gym)}/training-sessions/${session}`;
  const resource = useJsonResource(sessionPath);
  const record = resource.value;
  const frame = useClubFrame(resource.error ? resource : memberships.error ? memberships : gymResource.error ? gymResource : resource, bookingError);
  const eligible = !memberships.loading && !memberships.error
    && !gymResource.loading && !gymResource.error
    && eligibleMembership(memberships.value || [], gymResource.value, record, now);
  const availability = record ? sessionAvailability({ ...record, is_booked: bookings.hasSession(record.id) }, eligible, now) : null;
  const canBook = availability?.canBook;
  const reserve = async () => {
    if (!canBook || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setBookingError(null);
    try {
      const booking = data(await api(`${sessionPath}/bookings`, { method: 'POST', body: { membership_id: eligible.id } }));
      invalidateBookings();
      go(14, { confirmed: booking.id }, true);
    } catch (error) {
      setBookingError(error.message);
      invalidateBookings();
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };
  if (!record) return <ClubScreen number={4} actions={actions} frame={frame}>
    <Body><Tag onPress={() => go(3, { gym })}>Înapoi la program</Tag></Body>
  </ClubScreen>;
  const duration = Math.max(0, Math.round((Date.parse(record.ends_at) - Date.parse(record.starts_at)) / 60000));
  const trainer = record.trainer;
  const benefits = classBenefits(record.name);
  const patches = {
    '113:2089': { style: { height: undefined, width: '100%' } },
    '113:2090': { style: { minHeight: 0, paddingBottom: 0 } },
    '113:2092': panel(<Image source={artwork} accessible={false} contentFit="cover" priority="high" style={StyleSheet.absoluteFill} />),
    '113:2105': 'Clasă de grup',
    '113:2107': record.name,
    '113:2110': `${duration} min`,
    '113:2111': false,
    '113:2113': false,
    '113:2117': panel(<View style={{ width: '100%' }}><Card style={{ paddingHorizontal: 14, paddingVertical: 10, gap: 2, borderRadius: 20 }}>
      <Copy variant="strong">{dateLabel(record.starts_at, timezone)} · {classDetail(record, timezone)}</Copy>
      <Copy variant="small">{availability.badge}</Copy>
      {availability.reason && <Copy variant="small">{availability.reason}</Copy>}
    </Card></View>),
    '113:2138': panel(<View style={{ width: '100%', gap: 24 }}>
      {trainer && <Card style={{ paddingHorizontal: 14, paddingVertical: 18, minHeight: 84, justifyContent: 'center', borderRadius: 20, gap: 0 }}
        onPress={() => go(38, { gym, trainer: trainer.id, source: params.source })} label={`Vezi profilul: ${trainer.name}`}>
        <Row style={{ gap: 10 }}>
          <TrainerAvatar trainer={trainer} size={44} />
          <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
            <Copy variant="strong" style={{ fontSize: 15 }}>{trainer.name}</Copy>
            <Copy variant="small" style={{ fontSize: 12, lineHeight: 18 }}>{trainer.headline || 'Instructor clase de grup'}</Copy>
          </View>
        </Row>
        <Copy variant="link" style={{ position: 'absolute', right: 14, bottom: 6, fontSize: 12, lineHeight: 16 }}>Vezi profilul ›</Copy>
      </Card>}
      {record.description && <View style={{ gap: 8 }}>
        <Copy variant="heading">Despre antrenament</Copy>
        <Copy style={{ lineHeight: 25 }}>{record.description}</Copy>
      </View>}
      {benefits.length > 0 && <View style={{ gap: 12 }}>
        <Copy variant="heading">Beneficii</Copy>
        <View style={{ gap: 16 }}>
          {benefits.map(([, title, detail]) => <Row key={title} style={{ gap: 12, alignItems: 'flex-start' }}>
            <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color.green, marginTop: 10 }} />
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}><Copy style={{ lineHeight: 25 }}>{title}</Copy>{detail && <Copy variant="small">{detail}</Copy>}</View>
          </Row>)}
        </View>
      </View>}
    </View>),
    '113:2143': false,
    '113:2172': false,
    '113:2177': false,
    '113:2183': panel(<View style={{ width: '100%', paddingHorizontal: 20, paddingVertical: 16 }}>
      {canBook || busy ? <Button onPress={reserve} busy={busy}>Confirmă rezervarea</Button>
        : availability.state === 'booked' ? <Button kind="secondary" onPress={() => go(14)}>Vezi rezervările mele</Button>
        : <View accessibilityState={{ disabled: true }}
          style={{ minHeight: 48, borderRadius: 100, backgroundColor: color.line, alignItems: 'center', justifyContent: 'center' }}>
          <Copy style={{ color: color.muted, fontFamily: 'JakartaSemiBold' }}>{availability.button}</Copy>
        </View>}
    </View>),
  };
  return <ClubScreen number={4} actions={actions} frame={frame} patches={patches} />;
}

export function MyBookings({ actions, go, params }) {
  const { api, invalidateBookings } = useSession();
  const resource = useJsonResource('/v1/bookings?active=1&per_page=100', true);
  const deadlines = useMemo(() => resource.value?.flatMap(({ training_session: session }) => [
    Date.parse(session?.starts_at), Date.parse(session?.ends_at),
  ]), [resource.value]);
  const now = useClock(deadlines);
  const cancelling = useRef(false);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const bookings = (resource.value || []).filter(booking => Date.parse(booking.training_session?.ends_at) > now);
  const confirmed = bookings.some(booking => String(booking.id) === String(params.confirmed));
  const frame = useClubFrame(resource, error || (confirmed ? 'Rezervarea a fost confirmată.' : null));

  const cancel = async id => {
    if (cancelling.current) return;
    cancelling.current = true;
    setBusy(true);
    setError(null);
    try {
      await api('/v1/bookings/' + id, { method: 'DELETE' });
      setSelected(null);
    } catch (failure) {
      setError(failure.message);
    } finally {
      invalidateBookings();
      cancelling.current = false;
      setBusy(false);
    }
  };

  return <ClubScreen number={14} actions={actions} frame={frame}>
    <Body>
      {resource.loading && !resource.value && <ActivityIndicator color={color.green} accessibilityLabel="Se încarcă rezervările" />}
      {!resource.loading && !resource.error && !bookings.length && <>
        <Empty title="Nu ai rezervări" />
        <Button onPress={() => go(3, {}, true)}>Vezi programul claselor</Button>
      </>}
      {bookings.map(booking => {
        const session = booking.training_session;
        const timezone = session.gym?.timezone;
        const upcoming = Date.parse(session.starts_at) > now;
        const status = session.cancelled_at ? 'Clasă anulată' : upcoming ? 'Confirmată' : 'În desfășurare';
        return <Card key={booking.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Copy variant="heading" style={{ flex: 1 }}>{session.name}</Copy>
            <Tag>{status}</Tag>
          </Row>
          <Copy variant="small">{session.gym?.name} · {dateLabel(session.starts_at, timezone)}</Copy>
          <Copy variant="small">{classDetail(session, timezone)}</Copy>
          <Button kind="secondary" onPress={() => go(4, { gym: session.gym_id, session: session.id, timezone })}>Detalii clasă</Button>
          {upcoming && !session.cancelled_at && (selected === booking.id ? <>
            <Copy variant="small">Vrei să anulezi rezervarea?</Copy>
            <Button kind="danger" busy={busy || resource.loading} onPress={() => cancel(booking.id)}>Confirmă anularea</Button>
            {!busy && <Button kind="secondary" onPress={() => setSelected(null)}>Păstrează rezervarea</Button>}
          </> : <Button kind="danger" busy={busy} onPress={() => { setError(null); setSelected(booking.id); }}>Anulează rezervarea</Button>)}
        </Card>;
      })}
    </Body>
  </ClubScreen>;
}

function TrainerAvatar({ trainer, size = 80 }) {
  return trainer.photo_url ? <Image source={{ uri: photoUrl(trainer.photo_url) }} contentFit="cover" style={{ width: size, height: size, borderRadius: size }} /> :
    <View style={{ width: size, height: size, borderRadius: size, backgroundColor: color.sage, alignItems: 'center', justifyContent: 'center' }}>
      <Copy variant="strong" style={{ fontSize: size / 3, color: color.green }}>{trainer.name.trim().split(/\s+/).map(part => part[0]).slice(0, 2).join('')}</Copy>
    </View>;
}

export function Trainer({ actions, go, params }) {
  const { gym, trainer: requestedTrainer, session, source } = params;
  const now = useClock();
  const [pickedDay, setPickedDay] = useState(null);
  const memberships = useJsonResource(membershipsPath, true);
  const bookings = useBookings();
  const sessionResource = useJsonResource(gym && !requestedTrainer && session ? `${gymPath(gym)}/training-sessions/${session}` : null);
  const trainerId = requestedTrainer || sessionResource.value?.trainer_id;
  const recordResource = useJsonResource(gym && trainerId ? `${gymPath(gym)}/trainers/${trainerId}` : null);
  const gymResource = useJsonResource(gym ? gymPath(gym) : null);
  const timezone = gymResource.value?.timezone;
  const today = dateKey(new Date(now), timezone);
  const monday = classWeek(today).monday;
  const resource = useJsonResource(gym && trainerId && timezone ? `${gymPath(gym)}/trainers/${trainerId}/training-sessions?week=${monday}&per_page=100` : null, true);
  const trainer = recordResource.value;
  const name = trainer?.name;
  const schedule = trainerWeekSchedule(resource.value || [], trainerId, now, today, timezone, pickedDay);
  const loading = recordResource.loading || gymResource.loading || resource.loading || memberships.loading || sessionResource.loading;
  const error = recordResource.error || gymResource.error || resource.error || memberships.error || sessionResource.error;
  const reload = () => { recordResource.reload(); gymResource.reload(); resource.reload(); memberships.reload(); sessionResource.reload(); };
  return <ClubScreen number={38} actions={actions} compact frame={{
    notice: <Notice message={error} retry={reload} />,
    refreshControl: <RefreshControl refreshing={loading} onRefresh={reload} tintColor={color.green} />,
  }}>
    <Body>
      {!name ? <Empty title={loading ? 'Se încarcă profilul…' : 'Profilul antrenorului nu este disponibil'} /> : <>
        <View style={{ alignItems: 'center', paddingTop: 20, gap: 12 }}>
          <TrainerAvatar trainer={trainer} />
          <Copy variant="title" style={{ fontSize: 26, lineHeight: 38, textAlign: 'center' }}>{name}</Copy>
          <Copy style={{ fontFamily: 'JakartaSemiBold', fontSize: 13, color: color.forest, textAlign: 'center' }}>
            {trainer.headline || `Antrenor · ${gymResource.value?.name || 'Fitline'}`}
          </Copy>
        </View>
        <View style={{ gap: 10 }}>
          <Copy variant="heading">Despre</Copy>
          <View style={{ gap: 4 }}>
            <Copy style={{ fontSize: 15, lineHeight: 24 }}>{trainer.bio || trainer.headline || `Antrenor la ${gymResource.value?.name || 'Fitline'}.`}</Copy>
            {trainer.experience_years != null && <Copy style={{ fontSize: 15, lineHeight: 24 }}>
              <Copy variant="strong">Experiență: </Copy><Copy style={{ color: color.muted }}>{trainer.experience_years}+ ani</Copy>
            </Copy>}
          </View>
        </View>
        {trainer.specialties?.length > 0 && <View style={{ gap: 12, marginTop: 12, marginBottom: 8 }}>
          <Copy variant="heading">Specializări</Copy>
          {trainer.specialties.map(specialty => <Row key={specialty} style={{ gap: 12, alignItems: 'flex-start' }}>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: 18, alignItems: 'center' }}>
              <Copy style={{ color: color.green, fontSize: 17, lineHeight: 24 }}>✓</Copy>
            </View>
            <Copy style={{ flex: 1, minWidth: 0, fontSize: 15, lineHeight: 24 }}>{specialty}</Copy>
          </Row>)}
        </View>}
        <View style={{ gap: 16 }}>
          <Copy variant="heading">Clasele din săptămâna asta</Copy>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {schedule.days.map(day => {
              const active = day.key === schedule.selected;
              const available = day.sessions.length > 0;
              return <Pressable key={day.key} accessibilityRole="button"
                accessibilityLabel={dayAt(day.key, 0).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', timeZone: 'UTC' })}
                accessibilityState={{ selected: active, disabled: !available }} disabled={!available} onPress={() => setPickedDay(day.key)}
                style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: 58, borderRadius: 16, borderWidth: 1,
                  borderColor: active ? color.green : color.line, backgroundColor: active ? color.green : color.white,
                  alignItems: 'center', justifyContent: 'center', gap: 2, opacity: !available ? 0.4 : pressed ? 0.7 : 1 })}>
                <Copy style={{ fontSize: 11, lineHeight: 16, color: active ? color.white : color.muted }}>{day.label}</Copy>
                <Copy variant="strong" style={{ fontSize: 16, lineHeight: 23, color: active ? color.white : color.ink }}>{day.day}</Copy>
              </Pressable>;
            })}
          </View>
          {schedule.sessions.map(item => {
            const availability = sessionAvailability({ ...item, is_booked: bookings.hasSession(item.id) },
              eligibleMembership(memberships.value || [], gymResource.value, item, now), now);
            const duration = Math.round((Date.parse(item.ends_at) - Date.parse(item.starts_at)) / 60000);
            const remaining = item.remaining_spots ?? (item.capacity != null && item.bookings_count != null ? Math.max(0, item.capacity - item.bookings_count) : null);
            const muted = !availability.canBook;
            const open = () => go(4, { gym, session: item.id, timezone, source: source || 'membership' });
            const image = item.image_url ? { uri: photoUrl(item.image_url) } : /yoga|mobility|posture|stretch/i.test(item.name)
              ? require('../assets/figma/e817914c-a7fd-4b73-b78e-11c04b46af14.jpg') : /pilates/i.test(item.name)
                ? require('../assets/figma/2c33004f-df1b-48d4-8966-a9546dab372b.jpg') : require('../assets/figma/c99ca51c-298a-40a2-80ae-18dc79b5513b.jpg');
            return <Card key={item.id} style={{ padding: 10, borderRadius: 24 }}>
              <Row style={{ gap: 10 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={`Detalii ${item.name}`} onPress={open}
                  style={({ pressed }) => ({ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10, opacity: pressed ? 0.7 : 1 })}>
                  <Image source={image} contentFit="cover" style={{ width: 56, height: 62, borderRadius: 16, opacity: muted ? 0.65 : 1 }} />
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <Copy style={{ fontSize: 12, lineHeight: 18, color: muted ? color.muted : color.green }}>{classDetail(item, timezone)}</Copy>
                    <Text numberOfLines={1} style={{ fontFamily: 'JakartaBold', fontSize: 14, lineHeight: 21, color: muted ? color.muted : color.ink }}>{item.name}</Text>
                    <Copy variant="small" style={{ fontSize: 11, lineHeight: 17 }}>{duration} min · <Copy style={{ fontSize: 11, lineHeight: 17,
                      color: availability.canBook && remaining > 0 && remaining <= 3 ? '#d97706' : color.muted }}>{availability.badge}</Copy></Copy>
                  </View>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={`${availability.state === 'full' ? 'Complet' : availability.button}: ${item.name}`}
                  accessibilityState={{ disabled: !availability.canBook }} disabled={!availability.canBook} onPress={open}
                  style={({ pressed }) => ({ minWidth: 78, minHeight: 44, paddingHorizontal: 12, borderRadius: 999,
                    backgroundColor: availability.canBook ? color.green : color.sage, justifyContent: 'center', alignItems: 'center', opacity: pressed ? 0.7 : 1 })}>
                  <Copy style={{ fontFamily: 'JakartaSemiBold', fontSize: 12, lineHeight: 18, color: availability.canBook ? color.white : color.muted }}>
                    {availability.state === 'full' ? 'Complet' : availability.button}
                  </Copy>
                </Pressable>
              </Row>
            </Card>;
          })}
          {!schedule.sessions.length && !loading && !error && <Empty title="Nicio clasă programată săptămâna aceasta" detail="Clasele vor apărea aici când programul este publicat." />}
        </View>
        <Button onPress={() => go(3, { gym })}>Vezi programul claselor</Button>
      </>}
    </Body>
  </ClubScreen>;
}

export function Plan({ number, actions, go, params, development }) {
  const { gym, membership, plan } = params;
  const load = useCallback(async (api, signal) => membership
    ? { plan: await api(`/v1/memberships/${membership}`, { signal }).then(data) }
    : { plan: await api(gymPath(gym) + `/membership-plans/${plan}`, { signal }).then(data),
        gym: await api(gymPath(gym), { signal }).then(data) }, [gym, membership, plan]);
  const resource = useResource(membership || plan && gym ? `plan-${gym}-${plan}-${membership}` : null, load);
  const frame = useClubFrame(resource);
  const record = resource.value?.plan;
  const location = record?.gym ?? resource.value?.gym;
  const theme = membershipThemes[membershipThemeIndex({ gym: location })];
  const choices = useJsonResource(gym && [15, 33].includes(number) ? gymPath(gym) + '/membership-plans' : null, true);
  const planFamily = record?.name?.split(' — ')[0];
  const periods = (choices.value || []).filter(item => item.name.split(' — ')[0] === planFamily)
    .sort((left, right) => left.duration_days - right.duration_days);
  const fullAccess = (choices.value || []).find(item => !item.access_ends_at && item.allowed_days?.length === 7
    && item.duration_days === record?.duration_days);
  return <ClubScreen number={number} actions={actions} frame={frame}>
    <Body>
      {record && <>
        <Card tone="green" style={{ backgroundColor: theme.from, borderColor: theme.from, overflow: 'hidden' }}>
          <MembershipBackground theme={theme} />
          <Copy variant="small" style={onWhite}>{location?.name}</Copy>
          <Copy variant="title" style={onWhite}>{record.name || record.plan_name}</Copy>
          <Copy style={onWhite}>{price(record)} / {record.duration_days} zile</Copy>
        </Card>
        {record.image_url && <Photo uri={photoUrl(record.image_url)} label={record.name} />}
        {number === 15 && <>
          <Copy variant="heading">Durată</Copy>
          <FilterBar>{(periods.length ? periods : [record]).map(item => <Tag key={item.id}
            selected={item.id === record.id} onPress={() => { if (item.id !== record.id) go(15, { gym, plan: item.id }, true); }}>
            {`${item.duration_days} zile`}
          </Tag>)}</FilterBar>
          <Notice message={choices.error} retry={choices.reload} />
        </>}
        {record.description && <Copy>{record.description}</Copy>}
        {record.status && <Entry title={membershipStatus[record.status]}
          detail={`Valabilitate: ${dateLabel(record.starts_at)} – ${dateLabel(record.ends_at)}`} />}
        <Copy variant="heading">Condiții de acces</Copy>
        <Entry title="Zile permise" detail={record.allowed_days?.map(day => isoDays[day - 1]).join(', ')} />
        <Entry title="Interval de acces" detail={record.access_ends_at ? `Până la ${record.access_ends_at}` : 'În programul de funcționare'} />
        {number === 15 ? <>
          <Entry title="Total de plată" detail={price(record)} />
          <Entry title="Metodă de plată" detail="Card bancar" onPress={development} />
          <Button onPress={development}>Plătește {price(record)}</Button>
        </> : <>
          {plan && <Button onPress={() => go(15, { gym, plan })}>Alege perioada și continuă</Button>}
          {number === 33 && fullAccess && <Button kind="secondary" onPress={() => go(32, { gym, plan: fullAccess.id })}>Compară cu Full Access</Button>}
          {record.status === 'expired' && <Button onPress={() => go(6, { gym: location?.id })}>Vezi abonamentele disponibile</Button>}
          <Button kind="secondary" onPress={() => go(6, { gym: location?.id })}>Vezi sala</Button>
        </>}
      </>}
    </Body>
  </ClubScreen>;
}

export function Profile({ actions, go, signOut, development }) {
  const { user, activeGym } = useSession();
  const now = useClock();
  const load = useCallback((api, signal) => allPages(api, membershipsPath, signal), []);
  const resource = useResource('my-memberships', load);
  const frame = useClubFrame(resource);
  const memberships = resource.value?.filter(membership => membership.status === 'active') || [];
  const current = memberships.find(membership => membership.gym.id === activeGym) || memberships[0];
  const initials = user.name.trim().split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase();
  const expires = current ? Math.max(0, Math.ceil((Date.parse(current.ends_at) - now) / 86400000)) : 0;
  const patches = {
    '113:3151': initials,
    '113:3153': user.name,
    '113:3155': user.created_at ? `Membru din ${dateLabel(user.created_at)}` : 'Membru Fitline',
    '113:3158': user.email,
    '113:3163': current ? undefined : panel(<View style={{ width: '100%', gap: 8 }}>
      <Empty title={resource.loading ? 'Se încarcă abonamentele' : 'Fără abonament activ'} />
      <Button kind="secondary" onPress={() => go(2)}>Toate abonamentele mele</Button>
    </View>),
    '113:3174': current ? `${current.gym.name} — ${current.plan_name}` : '',
    '113:3181': dateLabel(current?.ends_at),
    '113:3186': `${expires} zile`,
    '113:3189': `Toate abonamentele mele (${resource.value?.length || 0})`,
    '113:3198': { style: { width: '100%' } },
    '113:3206': 'În dezvoltare',
    '113:3209': { style: { width: '100%' } },
    '113:3216': 'Rezervările mele',
    '113:3217': false,
    '113:3257': panel(<View style={{ width: '100%', marginTop: 20, gap: 8 }}>
      <Entry title="Explorează sălile" onPress={() => go(5)} />
      <Entry title="Istoric plăți" onPress={() => go(50)} />
      <View style={{ alignSelf: 'center' }}>
        <Button kind="danger" onPress={signOut}>Deconectează-te</Button>
      </View>
    </View>),
  };
  const links = {
    '113:3145': [45, 'Editează profilul'],
    '113:3188': [2, 'Toate abonamentele mele'],
    '113:3209': [14, 'Rezervările mele'],
    '113:3227': [45, 'Date personale și contact'],
    '113:3232': [48, 'Notificări și alerte'],
    '113:3247': [46, 'Securitate și cont'],
    '113:3252': [49, 'Ajutor și suport'],
  };
  const profileActions = (node, label) => {
    const link = links[node.id];
    if (link) return { press: () => go(link[0]), label: link[1] };
    if (current && node.id === '113:3173') return { press: () => go(32, { membership: current.id }), label: 'Detalii abonament' };
    if (node.id === '113:3198') return { press: development, label: 'Istoric vizite și scanări' };
    if (node.id === '113:3240') return { press: development, label: 'Limbă aplicație' };
    if (node.name === 'Link' && !label) return undefined;
    return actions(node, label);
  };
  return <ClubScreen number={13} actions={profileActions} frame={frame} patches={patches} />;
}
