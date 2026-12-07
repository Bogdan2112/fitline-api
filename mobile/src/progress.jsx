import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { allPages, data } from './api';
import { DesignFragment, DesignScreen } from './DesignScreen';
import { useResource } from './useResource';
import { useClock } from './useClock';
import { Pagination } from './Pagination';
import { Button, Card, color, Copy, Empty, Field, Notice, Row } from './ui';
import { dayKey, duration, exerciseGroups, inPeriod, number as formatNumber, shortDate, summary, timeline, weeklyWindow } from './progressData';

export function Segments({ options, value, onChange, subtle = false }) {
  return <View style={[styles.segments, subtle && styles.subtle]}>
    {options.map(([key, label]) => <Pressable key={key} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{ selected: value === key }} onPress={() => onChange(key)}
      style={({ pressed }) => [styles.segment, value === key && styles.selected, pressed && styles.pressed]}>
      <Copy style={[styles.segmentText, value === key && styles.selectedText]}>{label}</Copy>
    </Pressable>)}
  </View>;
}

export function ActivityIcon() {
  return <DesignFragment number={55} id="131:5725" />;
}

export function ProgressRow({ title, detail, onPress }) {
  return <Card onPress={onPress} label={title} style={styles.listCard}>
    <Row>
      <View style={styles.icon}><ActivityIcon /></View>
      <View style={styles.flex}><Copy style={styles.rowTitle}>{title}</Copy><Copy style={styles.caption}>{detail}</Copy></View>
      <Copy style={styles.chevron}>›</Copy>
    </Row>
  </Card>;
}

function Hint({ children }) {
  return <View style={styles.hint}><Copy style={{ color: color.green }}>✓</Copy><Copy style={styles.hintText}>{children}</Copy></View>;
}

function LineChart({ points, format, weight = false }) {
  const [width, setWidth] = useState(300);
  const [selection, setSelection] = useState(null);
  const selected = points[Math.min(selection ?? Math.max(0, points.findLastIndex(point => point.value != null)), points.length - 1)];
  const values = points.filter(point => point.value != null).map(point => point.value);
  const minimum = weight && values.length ? Math.min(...values) * 0.85 : 0;
  const maximum = Math.max(minimum + 1, ...values) * 1.12;
  const height = 140;
  const x = index => 12 + index * (width - 24) / Math.max(1, points.length - 1);
  const y = value => height - 16 - (value - minimum) / (maximum - minimum) * (height - 36);
  const segments = points.slice(1).map((point, index) => {
    const previous = points[index];
    if (point.value == null || previous.value == null) return null;
    const dx = x(index + 1) - x(index);
    const dy = y(point.value) - y(previous.value);
    return { index, dx, dy, left: x(index), top: y(previous.value), length: Math.hypot(dx, dy) };
  }).filter(Boolean);
  return <View style={{ gap: 8 }}>
    <View style={styles.chartReading} accessibilityLiveRegion="polite">
      <Copy style={styles.caption}>{selected?.detail || selected?.label || 'Fără date'}</Copy>
      <Copy style={styles.reading}>{selected?.value == null ? '—' : format(selected.value)}</Copy>
    </View>
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ height, position: 'relative' }}>
      {[0.25, 0.6, 0.95].map(level => <View key={level} style={[styles.gridline, { top: height * level }]} />)}
      <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
        {values.length === 1 && points.map((point, index) => point.value == null ? null : <View key={`single-${index}`} style={{ position: 'absolute', left: x(index) - 10, top: y(point.value), width: 20, height: Math.max(2, height - 10 - y(point.value)), backgroundColor: color.sage, borderTopWidth: 2, borderColor: color.green }} />)}
        {segments.flatMap(segment => Array.from({ length: 24 }, (_, step) => {
          const portion = step / 24;
          const top = segment.top + segment.dy * portion;
          return <View key={`${segment.index}-${step}`} style={{ position: 'absolute', left: segment.left + segment.dx * portion,
            top, height: height - 10 - top, width: segment.dx / 24 + 0.5, backgroundColor: color.sage, opacity: 0.8 }} />;
        }))}
        {segments.map(segment => <View key={segment.index} style={{ position: 'absolute', left: segment.left + segment.dx / 2 - segment.length / 2,
          top: segment.top + segment.dy / 2, width: segment.length, height: 2, backgroundColor: color.green,
          transform: [{ rotate: `${Math.atan2(segment.dy, segment.dx)}rad` }] }} />)}
      </View>
      {points.map((point, index) => point.value == null ? null : <Pressable key={index} accessibilityRole="button"
        accessibilityLabel={`${point.detail || point.label}: ${format(point.value)}`} accessibilityState={{ selected: selected === point }}
        onPress={() => setSelection(index)} onFocus={() => setSelection(index)}
        style={{ position: 'absolute', left: x(index) - 22, top: y(point.value) - 22, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <View style={[styles.point, selected === point && styles.activePoint]} />
      </Pressable>)}
    </View>
    <View style={styles.axis}>
      {points.map((point, index) => <Copy key={index} style={[styles.axisText, selected === point && { color: color.ink, fontFamily: 'JakartaBold' }]}>
        {points.length <= 7 || index % 3 === 0 || index === points.length - 1 ? point.label : ''}
      </Copy>)}
    </View>
  </View>;
}

function Metric({ value, label }) {
  return <Card style={styles.metric}><Copy style={styles.metricValue}>{value}</Copy><Copy style={styles.metricLabel}>{label}</Copy></Card>;
}

function Summary({ records, range, setRange, now, go, initialTime }) {
  const [metric, setMetric] = useState(initialTime ? 'time' : 'volume');
  const [weekOffset, setWeekOffset] = useState(0);
  const selected = inPeriod(records, range, now, weekOffset);
  const totals = summary(selected);
  const points = timeline(selected, range, now, metric, weekOffset);
  const week = weeklyWindow(now, weekOffset);
  const sunday = new Date(week.end.getTime() - 1);
  const earliest = records.length ? Math.min(...records.map(record => Date.parse(record.created_at))) : now;
  const previousAvailable = weeklyWindow(now, weekOffset - 1).end.getTime() > earliest;
  return <>
    <View style={styles.headingGroup}><Copy style={styles.title}>Rezumatul tău</Copy><Copy style={styles.subtitle}>Vezi cum evoluează rutina ta.</Copy></View>
    <Segments options={[[7, '7 zile'], [30, '30 zile'], [90, '90 zile'], [365, 'An']]} value={range} onChange={value => { setRange(value); setWeekOffset(0); }} />
    <Row style={{ gap: 10, alignItems: 'stretch' }}>
      <Metric value={totals.count} label="Antrenamente" />
      <Metric value={duration(totals.seconds)} label="Timp total" />
      <Metric value={totals.volume >= 1000 ? `${formatNumber(totals.volume / 1000)} t` : `${formatNumber(totals.volume)} kg`} label="Volum total" />
    </Row>
    <Card style={styles.chartCard}>
      <Segments subtle options={[["volume", 'Volum'], ["time", 'Timp']]} value={metric} onChange={setMetric} />
      {range === 7 && <Row style={{ justifyContent: 'space-between', gap: 6 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Săptămâna precedentă" disabled={!previousAvailable} onPress={() => setWeekOffset(value => value - 1)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: previousAvailable ? 1 : 0.3 }}><Copy style={{ color: color.green, fontSize: 24 }}>‹</Copy></Pressable>
        <View style={{ flex: 1, alignItems: 'center', gap: 3 }}><Copy style={styles.rowTitle}>{weekOffset === 0 ? 'Săptămâna curentă' : 'Săptămâna selectată'}</Copy><Copy style={styles.caption}>{shortDate(week.start)} – {shortDate(sunday)}</Copy></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Săptămâna următoare" disabled={weekOffset === 0} onPress={() => setWeekOffset(value => Math.min(0, value + 1))} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', opacity: weekOffset === 0 ? 0.3 : 1 }}><Copy style={{ color: color.green, fontSize: 24 }}>›</Copy></Pressable>
      </Row>}
      <Row style={{ justifyContent: 'space-between', gap: 4 }}><Copy style={styles.rowTitle}>{metric === 'time' ? 'Timp de antrenament' : 'Volum de antrenament'}</Copy>
        <Copy style={styles.caption}>{metric === 'time' ? (totals.timed ? `Medie: ${duration(totals.seconds / totals.timed)}` : '—') : 'kg'}</Copy></Row>
      {selected.length && (metric !== 'time' || totals.timed) ? <LineChart key={`${range}-${metric}-${weekOffset}`} points={points}
        format={value => metric === 'time' ? duration(value) : `${formatNumber(value)} kg`} /> : <Empty title="Încă nu sunt date în această perioadă" detail={metric === 'time' ? 'Durata apare pentru antrenamentele cu timp înregistrat.' : 'Salvează un antrenament pentru a vedea evoluția.'} />}
      {metric === 'volume' && <Copy style={styles.caption}>Date din antrenamentele salvate în jurnal</Copy>}
    </Card>
    <ProgressRow title="Evoluția exercițiilor" detail="Recorduri, greutăți și istoricul seturilor" onPress={() => go(56)} />
    <ProgressRow title="Activitatea pe zile" detail="Calendar și antrenamente salvate" onPress={() => go(53)} />
  </>;
}

function Exercises({ records, go }) {
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState('Toate');
  const groups = exerciseGroups(records).filter(group => group.sessions.length && group.name.toLocaleLowerCase('ro-RO').includes(query.trim().toLocaleLowerCase('ro-RO')) &&
    (muscle === 'Toate' || group.muscle.toLocaleLowerCase('ro-RO') === muscle.toLocaleLowerCase('ro-RO')));
  return <>
    <View style={styles.headingGroup}><Copy style={styles.title}>Exercițiile tale</Copy><Copy style={styles.subtitle}>Alege un exercițiu pentru a-i vedea evoluția.</Copy></View>
    <Field label="Caută un exercițiu" value={query} change={setQuery} placeholder="Împins, ramat, genuflexiuni…" />
    <Segments options={['Toate', 'Piept', 'Spate', 'Picioare'].map(label => [label, label])} value={muscle} onChange={setMuscle} />
    {groups.map(group => {
      const best = group.sessions.reduce((result, item) => item.weight > result.weight || item.weight === result.weight && item.best.reps > result.best.reps ? item : result);
      return <ProgressRow key={group.key} title={group.name}
        detail={`Record: ${formatNumber(best.weight)} kg × ${best.best.reps} · Ultima sesiune: ${shortDate(group.sessions.at(-1).workout.created_at)}`}
        onPress={() => go(52, { exercise: group.name })} />;
    })}
    {!groups.length && <Empty title="Niciun exercițiu găsit" detail="Schimbă filtrul sau adaugă seturi în jurnal." />}
    <Hint>Aici găsești doar exercițiile din antrenamentele salvate în jurnal.</Hint>
  </>;
}

function ExerciseEvolution({ records, name, go }) {
  const [metric, setMetric] = useState('weight');
  const [historyPage, setHistoryPage] = useState(1);
  const group = exerciseGroups(records).find(item => item.key === String(name).trim().toLocaleLowerCase('ro-RO'));
  if (!group?.sessions.length) return <Empty title="Alege un exercițiu din lista ta" />;
  const sessions = group.sessions;
  const chartSessions = sessions.slice(-12);
  const first = chartSessions[0][metric];
  const latest = sessions.at(-1)[metric];
  const format = value => `${formatNumber(value)}${metric === 'reps' ? ' rep.' : ' kg'}`;
  const points = chartSessions.map(item => ({ label: shortDate(item.workout.created_at), detail: shortDate(item.workout.created_at), value: item[metric] }));
  const delta = latest - first;
  return <>
    <View style={styles.headingGroup}><Copy style={styles.title}>{group.name}</Copy><Copy style={styles.subtitle}>{[group.muscle, group.equipment].filter(Boolean).join(' · ')}</Copy></View>
    <Segments options={[["weight", 'Greutate'], ["volume", 'Volum'], ["reps", 'Repetări']]} value={metric} onChange={setMetric} />
    <Card style={styles.chartCard}>
      <Copy style={styles.rowTitle}>{metric === 'weight' ? 'Greutatea maximă pe sesiune' : metric === 'volume' ? 'Volumul pe sesiune' : 'Repetări maxime pe sesiune'}</Copy>
      <Row style={{ justifyContent: 'space-between' }}><Copy style={styles.largeValue}>{format(latest)}</Copy><Copy style={styles.delta}>{delta > 0 ? '+' : ''}{format(delta)}</Copy></Row>
      <LineChart key={metric} points={points} format={format} weight={metric === 'weight'} />
      <Copy style={styles.caption}>{metric === 'weight' ? 'Greutatea maximă ridicată în fiecare sesiune.' : metric === 'volume' ? 'Suma greutate × repetări pentru toate seturile.' : 'Cel mai mare număr de repetări dintr-un set.'}</Copy>
      {sessions.length > 12 && <Copy style={styles.caption}>Grafic: ultimele 12 sesiuni · diferență față de prima afișată.</Copy>}
    </Card>
    <Copy variant="heading">Ultimele sesiuni</Copy>
    {sessions.slice().reverse().slice((historyPage - 1) * 3, historyPage * 3).map(session => <ProgressRow key={session.workout.id}
      title={`${shortDate(session.workout.created_at)} · ${formatNumber(session.best.kg)} kg × ${session.best.reps}`}
      detail={`Set de vârf · Volum: ${formatNumber(session.volume)} kg`} onPress={() => go(26, { workout: session.workout.id })} />)}
    <Pagination page={historyPage} lastPage={Math.ceil(sessions.length / 3)} onChange={setHistoryPage} />
    <Hint>Reperul folosește greutatea maximă; la egalitate, setul cu cele mai multe repetări.</Hint>
  </>;
}

function Calendar({ records, bookings, go, now }) {
  const today = new Date(now);
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(dayKey(today));
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const leading = (month.getDay() + 6) % 7;
  const cells = Math.ceil((leading + days) / 7) * 7;
  const activities = records.filter(item => dayKey(item.created_at) === selected);
  const sessions = bookings.map(booking => booking.training_session).filter(Boolean);
  const classes = sessions.filter(session => dayKey(session.starts_at) === selected);
  const activityDates = new Set([...records.map(item => dayKey(item.created_at)), ...sessions.map(session => dayKey(session.starts_at))]);
  const changeMonth = offset => {
    const next = new Date(month.getFullYear(), month.getMonth() + offset, 1);
    setMonth(next);
    const first = records.find(item => new Date(item.created_at).getMonth() === next.getMonth() && new Date(item.created_at).getFullYear() === next.getFullYear());
    setSelected(dayKey(first?.created_at || next));
  };
  const monthName = month.toLocaleDateString('ro-RO', { month: 'long', year: 'numeric' });
  return <>
    <View style={styles.headingGroup}><Row style={{ justifyContent: 'space-between' }}>
      <Copy style={[styles.title, { flex: 1, textTransform: 'capitalize' }]}>{monthName}</Copy>
      <Pressable accessibilityRole="button" accessibilityLabel="Luna precedentă" hitSlop={6} onPress={() => changeMonth(-1)} style={styles.monthArrow}><Copy>‹</Copy></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Luna următoare" hitSlop={6} onPress={() => changeMonth(1)} style={styles.monthArrow}><Copy>›</Copy></Pressable>
    </Row><Copy style={styles.subtitle}>Antrenamentele și clasele, într-un singur loc.</Copy></View>
    <Card style={styles.calendarCard}>
      <View style={styles.calendarRow}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((label, index) => <View key={index} style={[styles.dayCell, styles.weekdayCell]}><Copy style={styles.caption}>{label}</Copy></View>)}</View>
      {Array.from({ length: cells / 7 }, (_, row) => <View key={row} style={styles.calendarRow}>
        {Array.from({ length: 7 }, (_, column) => {
          const day = row * 7 + column - leading + 1;
          if (day < 1 || day > days) return <View key={column} style={styles.dayCell} />;
          const key = dayKey(new Date(month.getFullYear(), month.getMonth(), day));
          const active = activityDates.has(key);
          return <Pressable key={column} accessibilityRole="button" accessibilityLabel={`${day} ${monthName}${active ? ', cu activitate' : ''}`}
            accessibilityState={{ selected: selected === key }} onPress={() => setSelected(key)}
            style={({ pressed }) => [styles.dayCell, active && styles.dayActive, selected === key && styles.selected, pressed && styles.pressed]}>
            <Copy style={[styles.dayText, active && { color: color.forest, fontFamily: 'JakartaBold' }, selected === key && styles.selectedText]}>{day}</Copy>
          </Pressable>;
        })}
      </View>)}
      <Copy style={styles.caption}>Evidențiat: zile cu activitate · Selectat: {shortDate(`${selected}T12:00:00`)}</Copy>
    </Card>
    <Copy variant="heading" style={{ textTransform: 'capitalize' }}>{new Date(`${selected}T12:00:00`).toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' })}</Copy>
    {activities.map(workout => <ProgressRow key={workout.id} title={workout.name}
      detail={`Antrenament salvat · ${duration(workout.duration_seconds)} · ${formatNumber(workout.volume)} kg`}
      onPress={() => go(26, { workout: workout.id })} />)}
    {classes.map(session => <ProgressRow key={`class-${session.id}`} title={session.name}
      detail={`${session.cancelled_at ? 'Clasă anulată' : 'Clasă rezervată'} · ${new Date(session.starts_at).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })} · ${session.gym?.name || ''}`}
      onPress={() => go(4, { gym: session.gym_id, session: session.id })} />)}
    {!activities.length && !classes.length && <Empty title="Nicio activitate în această zi" detail="Selectează o zi evidențiată pentru a vedea activitatea." />}
    <Hint>Calendarul arată antrenamentele salvate și clasele rezervate. O rezervare nu confirmă prezența la clasă.</Hint>
  </>;
}

export function Progress({ number, actions, go, params }) {
  const [range, setRange] = useState(7);
  const now = useClock();
  const load = useCallback((api, signal) => api('/v1/progress', { signal }).then(data), []);
  const resource = useResource('journal:progress', load);
  const loadBookings = useCallback((api, signal) => allPages(api, '/v1/bookings?per_page=100', signal), []);
  const records = resource.value || [];
  const isExercise = [52, 58, 59].includes(number);
  const isCalendar = [28, 53].includes(number);
  const bookingResource = useResource(isCalendar && 'journal:calendar-bookings', loadBookings);
  const tab = isCalendar ? 53 : number === 56 || isExercise ? 56 : 55;
  return <DesignScreen number={number} actions={actions}
    refreshControl={<RefreshControl refreshing={resource.loading || bookingResource.loading} onRefresh={() => { resource.reload(); bookingResource.reload(); }} tintColor={color.green} />}
    notice={<><Notice message={resource.error} retry={resource.reload} /><Notice message={bookingResource.error} retry={bookingResource.reload} /></>}>
    <View style={styles.body}>
      {!isExercise && <Segments options={[[55, 'Rezumat'], [56, 'Exerciții'], [53, 'Activitate']]} value={tab} onChange={target => go(target, {}, true)} />}
      {resource.loading && !resource.value ? <ActivityIndicator color={color.green} accessibilityLabel="Se încarcă progresul" /> : resource.error && !resource.value ? null :
        isExercise ? <ExerciseEvolution records={records} name={params.exercise || (number === 58 ? 'Ramat la cablu' : number === 59 ? 'Genuflexiuni' : '')} go={go} /> :
        isCalendar ? <Calendar records={records} bookings={bookingResource.value || []} go={go} now={now} /> :
        number === 56 ? <Exercises records={records} go={go} /> :
        <Summary records={records} range={range} setRange={setRange} now={now} go={go} initialTime={[12, 57].includes(number)} />}
      {!resource.loading && !records.length && !resource.error && <Button onPress={() => go(8, {}, true)}>Începe primul antrenament</Button>}
    </View>
  </DesignScreen>;
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 28, gap: 20 },
  headingGroup: { gap: 16 },
  title: { fontFamily: 'JakartaExtraBold', fontSize: 26, lineHeight: 36, letterSpacing: -0.6 },
  subtitle: { fontSize: 14, color: color.muted, lineHeight: 21 },
  segments: { flexDirection: 'row', borderWidth: 1, borderColor: color.line, borderRadius: 999, padding: 4, gap: 4, backgroundColor: color.white },
  subtle: { backgroundColor: color.cream },
  segment: { flex: 1, minWidth: 0, minHeight: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 999, paddingHorizontal: 2 },
  selected: { backgroundColor: color.green },
  segmentText: { fontSize: 12, lineHeight: 18, color: color.muted, textAlign: 'center', fontFamily: 'JakartaMedium' },
  selectedText: { color: color.white, fontFamily: 'JakartaBold' },
  metric: { flex: 1, minWidth: 0, paddingHorizontal: 12, paddingVertical: 14, borderRadius: 20, minHeight: 88, justifyContent: 'center', gap: 4 },
  metricValue: { fontFamily: 'JakartaExtraBold', color: color.forest, fontSize: 17, lineHeight: 24 },
  metricLabel: { fontSize: 11, lineHeight: 17, color: color.muted },
  chartCard: { padding: 14, gap: 16 },
  chartReading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 24 },
  reading: { fontFamily: 'JakartaBold', color: color.green, fontSize: 12 },
  caption: { fontSize: 12, lineHeight: 18, color: color.muted },
  gridline: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: color.line },
  point: { width: 8, height: 8, borderWidth: 1.5, borderColor: color.green, backgroundColor: color.white, borderRadius: 8 },
  activePoint: { backgroundColor: color.green, width: 10, height: 10, borderColor: color.white, borderWidth: 2, boxShadow: '0px 2px 5px rgba(20,83,45,0.25)' },
  axis: { flexDirection: 'row', justifyContent: 'space-between', gap: 2 },
  axisText: { flex: 1, fontSize: 10, lineHeight: 16, color: color.muted, textAlign: 'center' },
  listCard: { minHeight: 100, justifyContent: 'center', padding: 16 },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 40, backgroundColor: color.sage },
  flex: { flex: 1, minWidth: 0, gap: 3 },
  rowTitle: { fontSize: 14, lineHeight: 21, fontFamily: 'JakartaBold' },
  chevron: { color: color.green, fontSize: 25 },
  hint: { flexDirection: 'row', gap: 10, backgroundColor: color.sage, paddingHorizontal: 14, paddingVertical: 16, borderRadius: 16 },
  hintText: { flex: 1, fontSize: 13, lineHeight: 20, color: color.forest },
  largeValue: { fontSize: 30, lineHeight: 42, fontFamily: 'JakartaExtraBold', color: color.forest },
  delta: { fontSize: 13, fontFamily: 'JakartaBold', color: color.green },
  calendarCard: { gap: 4, padding: 12, borderRadius: 20 },
  weekdayCell: { height: 24 },
  calendarRow: { flexDirection: 'row', gap: 3 },
  dayCell: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  dayText: { fontSize: 12, lineHeight: 18, color: color.muted },
  dayActive: { backgroundColor: color.sage },
  monthArrow: { width: 32, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.65 },
});
