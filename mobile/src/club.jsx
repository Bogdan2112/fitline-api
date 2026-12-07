import { useCallback, useState } from 'react';
import { Modal, Pressable, RefreshControl, ScrollView, View, useWindowDimensions } from 'react-native';
import { allPages, data, photoUrl } from './api';
import { eligibleMembership, membershipIsCurrent, sessionAvailability } from './bookingEligibility';
import { DesignFragment, DesignScreen } from './DesignScreen';
import { useJsonResource, useResource } from './useResource';
import { useClock } from './useClock';
import { classWeek, classScheduleMessage } from './classScheduleData';
import { GymDetail, WeeklySchedule } from './gymDetail';
import { useSession } from './session';
import { Body, Button, Card, color, Copy, Empty, Entry, Field, FilterBar, Notice, Photo, Row, Tag } from './ui';

const gymPath = id => `/v1/gyms/${id}`;
const membershipsPath = '/v1/memberships?per_page=100';
const gymListPath = '/v1/gyms?per_page=100';
const membershipStatus = { active: 'Activ', expired: 'Expirat', scheduled: 'Programat', cancelled: 'Anulat' };
const days = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];
const isoDays = [...days.slice(1), days[0]];
const onWhite = { color: color.white };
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

function ClubScreen({ number, actions, patches, frame, children, compact }) {
  return <DesignScreen number={number} actions={actions} patches={patches} compact={compact} {...frame}>{children}</DesignScreen>;
}

function MembershipCard({ membership, selected, go, allowSelection, choose }) {
  const gym = membership.gym;
  const active = membership.status === 'active';
  const foreground = active ? onWhite : undefined;
  return <Card tone={active ? 'green' : undefined}>
    <Row><Tag>{selected ? 'Selectat curent' : membershipStatus[membership.status] || membership.status}</Tag></Row>
    <Copy variant="title" style={foreground}>{gym.name}</Copy>
    <Copy style={foreground}>{membership.plan_name}</Copy>
    <Copy style={foreground}>Valabil până la {dateLabel(membership.ends_at)}</Copy>
    <Copy style={foreground}>{membership.access_ends_at ? `Acces până la ${membership.access_ends_at}` : 'Acces în programul sălii'}</Copy>
    <Button kind="secondary" onPress={() => go(32, { membership: membership.id })}>Detalii abonament</Button>
    <Button kind="secondary" onPress={() => go(6, { gym: gym.id })}>Detalii sală</Button>
    <Button kind="secondary" onPress={() => go(3, { gym: gym.id })}>Orar clase</Button>
    {allowSelection && active && !selected && <Button kind="secondary" onPress={choose}>Selectează acest abonament</Button>}
  </Card>;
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
  const patches = {
    '113:1681': { style: { height: undefined } },
    '113:1693': { style: { flexGrow: 0, flexBasis: 'auto' } },
    '113:1694': { style: { paddingBottom: 16 } },
    '113:1706': { style: { backgroundColor: color.forest, height: undefined, padding: 20, width: '100%' } },
    '113:1707': { style: { width: '100%', height: '100%' } },
    '113:1711': { style: { position: 'relative', left: undefined, top: undefined, width: '100%' } },
    '113:1717': { style: { width: '100%' } },
    '113:1718': { style: { flexGrow: 1, flexShrink: 1, minWidth: 0 } },
    '113:1724': { style: { height: undefined, width: '100%' } },
    '113:1701': user.name.split(' ')[0],
    '113:1696': panel(<Tag>{user.name.split(/\s+/).map(name => name[0]).slice(0, 2).join('').toUpperCase()}</Tag>),
    '113:1719': { text: current.gym.name, style: { width: '100%' } },
    '113:1725': current.plan_name,
    '113:1732': dateLabel(current.ends_at, currentGym?.timezone),
    '113:1737': `${daysRemaining} zile`,
    '113:1748': { style: { height: undefined, width: '100%' } },
    '113:1749': interval,
    '113:1753': allowed && currentTime >= hours.opens_at && currentTime < cutoff ? 'Deschis acum' : 'Acces conform programului',
    '113:1767': false,
    '113:1764': 'Ocupare sală · În dezvoltare',
    '113:1771': 'Program clase',
    '113:1774': panel(<View style={{ width: '100%', gap: 16 }}><Entry title="Vezi clasele disponibile" detail={current.gym.name} onPress={() => go(3, { gym: current.gym.id })} /><Button kind="secondary" onPress={() => go(5)}>Explorează sălile și abonamentele</Button></View>),
  };
  const homeActions = (node, label) => {
    if (node.id === '113:1719') return { press: () => go(32, { membership: current.id }), label: 'Detalii abonament' };
    if (node.id === '113:1738') return { press: () => go(7), label: 'Cod QR Acces Sală' };
    return actions(node, label);
  };
  return <ClubScreen number={1} actions={homeActions} patches={patches} frame={frame} compact />;
}

export function Memberships({ number, actions, go, back }) {
  const { activeGym, setActiveGym } = useSession();
  const load = useCallback((api, signal) => allPages(api, membershipsPath, signal), []);
  const resource = useResource('my-memberships', load);
  const frame = useClubFrame(resource);
  const memberships = resource.value || [];
  const selected = memberships.find(m => m.status === 'active' && m.gym.id === activeGym) ||
    memberships.find(m => m.status === 'active');
  return <ClubScreen number={number} actions={actions} frame={frame}>
    <Body>
      {number === 31 && <Copy variant="title">Alege sala activă</Copy>}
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

export function Explore({ actions, go, params, development }) {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState('Săli');
  const [selectedGym, setSelectedGym] = useState(null);
  const city = String(params.city || '');
  const load = useCallback((api, signal) => allPages(api, gymListPath + (city ? `&city=${encodeURIComponent(city)}` : ''), signal), [city]);
  const resource = useResource(`gyms-${city}`, load);
  const frame = useClubFrame(resource);
  const gyms = (resource.value || []).filter(gym =>
    `${gym.name} ${gym.city}`.toLocaleLowerCase('ro').includes(query.trim().toLocaleLowerCase('ro')));
  const planGymId = gyms.find(gym => gym.id === selectedGym?.id)?.id || gyms[0]?.id;
  const planResource = useJsonResource(mode === 'Abonamente' && planGymId ? gymPath(planGymId) + '/membership-plans' : null, true);
  return <ClubScreen number={5} actions={actions} frame={frame}>
    <Body>
      <Field label="Caută sală sau zonă" value={query} change={setQuery} placeholder="Caută sală sau zonă..." />
      <FilterBar>
        {['Abonamente', 'Săli'].map(tab => <Tag key={tab} selected={mode === tab} onPress={() => setMode(tab)}>{tab}</Tag>)}
        <Tag onPress={() => go(34, { city })}>Filtre{city ? ` · ${city}` : ''}</Tag>
        <Tag onPress={development}>Hartă</Tag>
      </FilterBar>
      {mode === 'Săli' && <>
        <Copy variant="heading">Săli Fitline</Copy>
        {gyms.map(gym => <Entry key={gym.id} title={gym.name} detail={gym.city} onPress={() => go(6, { gym: gym.id })} />)}
      </>}
      {mode === 'Abonamente' && <>
        <Copy variant="heading">Abonamente disponibile</Copy>
        <FilterBar>{gyms.map(gym => <Tag key={gym.id} selected={planGymId === gym.id} onPress={() => setSelectedGym(gym)}>{gym.name}</Tag>)}</FilterBar>
        <Notice message={planResource.error} retry={planResource.reload} />
        {(planResource.value || []).map(plan => <Entry key={plan.id} title={plan.name}
          detail={price(plan)} onPress={() => go(plan.access_ends_at ? 33 : 32, { gym: plan.gym_id, plan: plan.id })} />)}
      </>}
      {!gyms.length && !resource.loading && !resource.error && <>
        <Empty title="Căutare fără rezultate" detail="Încearcă alt nume sau alt oraș." />
        <Button kind="secondary" onPress={() => { setQuery(''); go(5, {}, true); }}>Resetează filtrele</Button>
      </>}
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
        const availability = sessionAvailability(record, eligibleMembership(memberships.value || [], gym.value, record, now), now);
        const muted = ['ended', 'started', 'cancelled', 'full'].includes(availability.state);
        const badgeColor = muted ? color.muted : color.green;
        return <DesignFragment key={record.id} number={3} id="113:2002"
          patches={{
            '113:2005': panel(<Copy style={{ fontSize: 13 * ratio, lineHeight: 19.5 * ratio, fontFamily: 'JakartaBold', color: muted ? color.muted : color.green }}>
              {classDetail(record, timezone)} <Copy style={{ fontSize: 13 * ratio, fontFamily: 'JakartaMedium', color: color.muted }}>({duration} min)</Copy>
            </Copy>),
            '113:2004': { style: { flex: 1, flexShrink: 1 } },
            '113:2006': { style: { backgroundColor: muted ? color.line : availability.state === 'available' && record.capacity !== null ? color.mint : color.sage } },
            '113:2007': availability.state === 'available' && Number.isFinite(record.remaining_spots) ? undefined : false,
            '113:2008': { text: availability.badge, style: { color: badgeColor } },
            '113:2009': { style: { height: undefined, minHeight: 52 } },
            '113:2010': panel(<View style={{ width: 44 * ratio, height: 44 * ratio, borderRadius: 22 * ratio,
              backgroundColor: color.sage, alignItems: 'center', justifyContent: 'center' }}>
              <Copy variant="strong" style={{ color: color.forest }}>{record.name.trim().slice(0, 1)}</Copy>
            </View>),
            '113:2012': { style: { height: undefined } },
            '113:2013': { text: record.name, style: { color: muted ? color.muted : color.ink, fontSize: 16 } },
            '113:2014': { style: { height: undefined } },
            '113:2015': { text: availability.reason || record.description?.match(/Antrenor: ([^.]+)\./)?.[1] || gym.value?.name || '',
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


export function ClassDetail({ actions, go, params, development }) {
  const { gym, session, timezone } = params;
  const memberships = useJsonResource(membershipsPath, true);
  const gymResource = useJsonResource(gym ? gymPath(gym) : null);
  const now = useClock();
  const load = useCallback((api, signal) => api(gymPath(gym) + `/training-sessions/${session}`, { signal }).then(data), [gym, session]);
  const resource = useResource(gym && session && `session-${gym}-${session}`, load);
  const record = resource.value;
  const frame = useClubFrame(resource.error ? resource : memberships.error ? memberships : gymResource.error ? gymResource : resource);
  const eligible = params.source === 'membership' && !memberships.loading && !memberships.error
    && !gymResource.loading && !gymResource.error
    && eligibleMembership(memberships.value || [], gymResource.value, record, now);
  const availability = record ? sessionAvailability(record, eligible, now) : null;
  const canBook = availability?.canBook;
  if (!record) return <ClubScreen number={4} actions={actions} frame={frame}>
    <Body><Tag onPress={() => go(3, { gym })}>Înapoi la program</Tag></Body>
  </ClubScreen>;
  const duration = Math.max(0, Math.round((Date.parse(record.ends_at) - Date.parse(record.starts_at)) / 60000));
  const patches = {
    '113:2105': 'Clasă de grup',
    '113:2107': record.name,
    '113:2110': `${duration} min`,
    '113:2111': false,
    '113:2113': false,
    '113:2117': panel(<View style={{ width: '100%' }}><Card>
      <Copy variant="strong">{dateLabel(record.starts_at, timezone)} · {classDetail(record, timezone)}</Copy>
      <Copy variant="small">{availability.badge}</Copy>
      {availability.reason && <Copy variant="small">{availability.reason}</Copy>}
    </Card></View>),
    '113:2138': record.description ? { style: { height: undefined } } : false,
    '113:2142': record.description || '',
    '113:2143': false,
    '113:2172': false,
    '113:2177': false,
    '113:2183': canBook ? undefined : panel(<View style={{ width: '100%', paddingHorizontal: 20, paddingVertical: 16 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: true }} disabled
        style={{ minHeight: 48, borderRadius: 100, backgroundColor: color.line, alignItems: 'center', justifyContent: 'center' }}>
        <Copy style={{ color: color.muted, fontFamily: 'JakartaSemiBold' }}>{availability.button}</Copy>
      </Pressable>
    </View>),
  };
  return <ClubScreen number={4} actions={(node, label) => node.id === '113:2185'
    ? (canBook ? { press: development } : undefined) : actions(node, label)} frame={frame} patches={patches} />;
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
  const choices = useJsonResource(gym && [15, 33].includes(number) ? gymPath(gym) + '/membership-plans' : null, true);
  const planFamily = record?.name?.split(' — ')[0];
  const periods = (choices.value || []).filter(item => item.name.split(' — ')[0] === planFamily)
    .sort((left, right) => left.duration_days - right.duration_days);
  const fullAccess = (choices.value || []).find(item => !item.access_ends_at && item.allowed_days?.length === 7
    && item.duration_days === record?.duration_days);
  return <ClubScreen number={number} actions={actions} frame={frame}>
    <Body>
      {record && <>
        <Card tone="green">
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
    '113:3206': 'În dezvoltare',
    '113:3218': 'În dezvoltare',
    '113:3257': panel(<View style={{ width: '100%', marginTop: 20, gap: 8 }}>
      <Entry title="Explorează sălile" onPress={() => go(5)} />
      <Entry title="Istoric plăți" onPress={() => go(50)} />
      <Button kind="danger" onPress={signOut}>Deconectează-te de pe acest dispozitiv</Button>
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
