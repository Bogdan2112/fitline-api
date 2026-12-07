import { Image } from 'expo-image';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, TextInput, View } from 'react-native';
import { data } from './api';
import { DesignScreen } from './DesignScreen';
import { ExercisePicker } from './ExercisePicker';
import { duration, number as formatNumber, shortDate } from './progressData';
import { useResource } from './useResource';
import { useSession } from './session';
import { parseSetValues, setIsChanged } from './workoutData';
import { Button, color, Copy, Empty, Notice, Row } from './ui';

function exerciseIcon(exercise) {
  if (exercise.kind === 'cardio') return require('../assets/workout-cardio.svg');
  if (exercise.target_muscle === 'Spate') return require('../assets/workout-row.svg');
  if (exercise.target_muscle === 'Picioare') return require('../assets/workout-legs.svg');
  return require('../assets/workout-strength.svg');
}

function ExerciseAccordion({ exercise, expanded, toggle, go, workout }) {
  const { api, invalidateJournal } = useSession();
  const [drafts, setDrafts] = useState({});
  const [newRows, setNewRows] = useState([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const running = useRef(false);
  const sequence = useRef(0);
  const cardio = exercise.kind === 'cardio';
  const sets = exercise.sets || [];
  const loadPrevious = useCallback((get, signal) => get(`/v1/exercises/${exercise.id}/previous`, { signal }).then(payload => data(payload) || { sets: [], performed_at: null }), [exercise.id]);
  const previous = useResource(expanded && !cardio && `journal:previous-${exercise.id}`, loadPrevious);
  const changedSets = sets.filter(set => drafts[set.id] && setIsChanged(set, drafts[set.id]));
  const dirty = changedSets.length > 0 || newRows.length > 0;
  const change = (row, key, value) => {
    setError(''); setStatus('');
    if (row.id) setDrafts(current => ({ ...current, [row.id]: { ...(current[row.id] || { kg: String(row.kg), reps: String(row.reps) }), [key]: value } }));
    else setNewRows(current => current.map(item => item.key === row.key ? { ...item, [key]: value } : item));
  };
  const addSet = () => {
    setError(''); setStatus('');
    setNewRows(current => [...current, { key: `new-${++sequence.current}`, kg: '', reps: '' }]);
  };
  const save = async () => {
    if (running.current) return;
    const existing = changedSets.map(set => ({ id: set.id, values: parseSetValues(drafts[set.id]) }));
    const additions = newRows.map(row => ({ key: row.key, values: parseSetValues(row) }));
    if ([...existing, ...additions].some(row => !row.values)) return setError('Completează o greutate de minimum 0 kg și un număr întreg de repetări mai mare decât 0.');
    running.current = true; setSaving(true); setError(''); setStatus('');
    let written = 0;
    try {
      for (const row of existing) {
        await api(`/v1/sets/${row.id}`, { method: 'PATCH', body: row.values });
        written++;
      }
      for (const row of additions) {
        await api(`/v1/exercises/${exercise.id}/sets`, { method: 'POST', body: row.values });
        written++;
        setNewRows(current => current.filter(item => item.key !== row.key));
      }
      setStatus('Salvat');
    } catch (requestError) {
      setError((written ? 'O parte dintre seturi au fost salvate. ' : '') + requestError.message);
    } finally {
      if (written) invalidateJournal();
      setSaving(false); running.current = false;
    }
  };
  const displayedRows = [...sets.map(set => ({ ...set, key: String(set.id), ...(drafts[set.id] || {}) })), ...newRows];
  return <View style={[styles.exerciseCard, expanded && styles.expandedCard]}>
    <Pressable accessibilityRole="button" accessibilityLabel={`${expanded ? 'Închide' : 'Deschide'} ${exercise.name}`} accessibilityState={{ expanded }} onPress={toggle}
      style={({ pressed }) => [styles.exerciseHeader, pressed && styles.pressed]}>
      <View style={styles.icon}><Image accessible={false} source={exerciseIcon(exercise)} style={{ width: 20, height: 20 }} /></View>
      <View style={styles.fill}>
        <Copy style={styles.exerciseName}>{exercise.name}{exercise.target_muscle && !expanded ? <Copy style={styles.meta}> · {exercise.target_muscle}</Copy> : null}</Copy>
        {expanded && exercise.target_muscle && <Copy style={styles.meta}>{exercise.target_muscle}{exercise.mechanic ? ` · ${exercise.mechanic}` : ''}</Copy>}
        <View style={styles.pills}>
          {cardio ? <Copy style={[styles.setPill, styles.bestPill]}>Cardio · {duration(exercise.duration_seconds)}</Copy> :
            sets.length ? <>{sets.slice(0, 3).map((set, index) => <Copy key={set.id} style={[styles.setPill, index === 0 && styles.bestPill]}>{formatNumber(set.kg)}×{set.reps}</Copy>)}{sets.length > 3 && <Copy style={styles.meta}>+{sets.length - 3}</Copy>}</> : <Copy style={styles.meta}>Fără seturi</Copy>}
          {dirty && status !== 'Salvat' && <Copy style={styles.unsaved}>Nesalvat</Copy>}
        </View>
      </View>
      <Image accessible={false} source={require('../assets/workout-chevron.svg')} style={{ width: 18, height: 18, transform: [{ rotate: expanded ? '90deg' : '0deg' }] }} />
    </Pressable>
    {expanded && <View style={styles.editor}>
      {cardio ? <>
        <Row style={{ justifyContent: 'space-between' }}><Copy style={styles.meta}>Durată înregistrată</Copy><Copy variant="strong" style={{ color: color.green }}>{duration(exercise.duration_seconds)}</Copy></Row>
        <Pressable accessibilityRole="button" onPress={() => go(23, { workout, exercise: exercise.id, name: exercise.name, kind: 'cardio' })} style={styles.sageAction}><Copy style={styles.actionText}>Editează durata</Copy></Pressable>
      </> : <>
        <View style={[styles.tableRow, { minHeight: 18 }]}><Copy style={[styles.columnLabel, { width: 28 }]}>SET</Copy><Copy style={[styles.columnLabel, styles.previousColumn]}>ANTERIOR</Copy><Copy style={[styles.columnLabel, styles.inputColumn]}>KG</Copy><Copy style={[styles.columnLabel, styles.inputColumn]}>REP</Copy></View>
        {displayedRows.map((row, index) => {
          const before = previous.value?.sets?.[index];
          return <View key={row.key} style={styles.tableRow}>
            {row.id ? <Pressable accessibilityRole="button" accessibilityLabel={`Opțiuni set ${index + 1} ${exercise.name}`} disabled={saving} onPress={() => go(21, { workout, exercise: exercise.id, set: row.id, name: exercise.name })} style={styles.numberColumn}><Copy style={styles.setNumber}>{index + 1}</Copy></Pressable> : <View style={styles.numberColumn}><Copy style={styles.setNumber}>{index + 1}</Copy></View>}
            <Copy style={[styles.previousColumn, styles.previousValue]}>{previous.loading ? '…' : before ? `${formatNumber(before.kg)} kg × ${before.reps}` : '—'}</Copy>
            <TextInput accessibilityLabel={`Greutate set ${index + 1} ${exercise.name}`} keyboardType="decimal-pad" value={String(row.kg ?? '')} onChangeText={value => change(row, 'kg', value)} editable={!saving} placeholder="kg" style={styles.setInput} />
            <TextInput accessibilityLabel={`Repetări set ${index + 1} ${exercise.name}`} keyboardType="number-pad" value={String(row.reps ?? '')} onChangeText={value => change(row, 'reps', value)} editable={!saving} placeholder="rep" style={styles.setInput} />
          </View>;
        })}
        {previous.error && <Pressable accessibilityRole="button" onPress={previous.reload}><Copy style={styles.error}>Nu putem încărca sesiunea anterioară. Reîncearcă.</Copy></Pressable>}
        {error ? <Copy style={styles.error} accessibilityLiveRegion="polite">{error}</Copy> : null}
        {status ? <Copy style={styles.saved}>{status}</Copy> : null}
        {saving && <ActivityIndicator color={color.green} accessibilityLabel="Se salvează seturile" />}
        {dirty && status !== 'Salvat' && <View style={{ gap: 4 }}><Button onPress={save} busy={saving}>Salvează modificările</Button><Pressable accessibilityRole="button" disabled={saving} onPress={() => { setDrafts({}); setNewRows([]); setError(''); setStatus(''); }} style={styles.textAction}><Copy style={styles.meta}>Renunță la modificări</Copy></Pressable></View>}
        <Pressable accessibilityRole="button" accessibilityLabel={`Adaugă set la ${exercise.name}`} disabled={saving} onPress={addSet} style={({ pressed }) => [styles.sageAction, pressed && styles.pressed]}><Copy style={styles.actionText}>＋ Adaugă set</Copy></Pressable>
        <Pressable accessibilityRole="button" disabled={saving} onPress={() => go(23, { workout, exercise: exercise.id, name: exercise.name })} style={styles.textAction}><Copy style={styles.meta}>Editează exercițiul</Copy></Pressable>
      </>}
    </View>}
  </View>;
}

export function WorkoutDetail({ number, actions, go, params, mutation, onDelete }) {
  const workout = params.workout;
  const [expanded, setExpanded] = useState(null);
  const [menu, setMenu] = useState(false);
  const [picker, setPicker] = useState(null);
  const load = useCallback((api, signal) => api(`/v1/workouts/${workout}`, { signal }).then(data), [workout]);
  const resource = useResource(workout && `journal:workout-${workout}`, load);
  const record = resource.value;
  const totalSets = record?.exercises?.reduce((sum, exercise) => sum + (exercise.sets?.length || 0), 0) || 0;
  const footer = record ? <View style={styles.footer}><Button onPress={() => number === 20 ? go(24, { workout, title: record.name }) : go(number === 25 ? 26 : 20, { workout }, number === 25)}>
    {number === 20 ? 'Finalizează antrenamentul' : number === 25 ? 'Vezi detaliile' : 'Deschide antrenamentul'}
  </Button></View> : null;
  return <DesignScreen number={number} actions={actions} footer={footer}
    refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={color.green} />}
    notice={<Notice message={mutation.error || resource.error} retry={resource.reload} />}>
    <View style={styles.body}>
      {resource.loading && !record && <ActivityIndicator color={color.green} />}
      {record && <>
        <View style={styles.hero}>
          <Image accessible={false} source={require('../assets/workout-hero.svg')} style={StyleSheet.absoluteFill} contentFit="fill" />
          <Row style={{ alignItems: 'flex-start', justifyContent: 'space-between' }}><View style={styles.fill}><Copy style={styles.heroTitle}>{record.name.replace(/\s*[·—]\s*Demo$/, '')}</Copy><Copy style={styles.heroMeta}>{number === 20 ? 'Sesiune activă' : number === 25 ? 'Salvat în jurnal' : shortDate(record.created_at)}{record.name.includes('Demo') ? ' · Demo' : ''}</Copy></View>
            <Pressable accessibilityRole="button" accessibilityLabel="Meniu antrenament" accessibilityState={{ expanded: menu }} onPress={() => setMenu(!menu)} style={styles.menuButton}><Copy style={{ color: color.white, fontSize: 20, lineHeight: 24 }}>···</Copy></Pressable></Row>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 22 }}>
            <View style={styles.fill}><Copy style={styles.heroMeta}>Timp de antrenament</Copy><Copy style={styles.heroTime}>{duration(record.duration_seconds)}</Copy></View>
            <View style={{ alignItems: 'flex-end' }}><Copy style={styles.heroCount}>{record.exercises.length} exerciții</Copy><Copy style={styles.heroMeta}>{totalSets} seturi</Copy></View>
          </Row>
        </View>
        {menu && <View style={styles.menuCard}><Pressable accessibilityRole="button" onPress={() => go(19, { workout, title: record.name })} style={styles.menuItem}><Copy style={styles.actionText}>Editează antrenamentul</Copy></Pressable><Pressable accessibilityRole="button" onPress={onDelete} style={styles.menuItem}><Copy style={styles.error}>Șterge antrenamentul</Copy></Pressable></View>}
        {number === 25 ? <Pressable accessibilityRole="button" onPress={() => go(8, {}, true)} style={styles.textAction}><Copy style={styles.actionText}>Înapoi la jurnal</Copy></Pressable> : <>
          <Copy variant="heading" style={{ marginTop: 4 }}>Exerciții</Copy>
          {!record.exercises.length && <Empty title="Adaugă primul exercițiu" />}
          <View style={{ gap: 10 }}>{record.exercises.map(exercise => <ExerciseAccordion key={exercise.id} exercise={exercise} workout={workout} go={go} expanded={expanded === exercise.id} toggle={() => setExpanded(value => value === exercise.id ? null : exercise.id)} />)}</View>
          <View style={styles.addActions}><Pressable accessibilityRole="button" onPress={() => setPicker('strength')} style={styles.addButton}><Copy style={styles.actionText}>＋ Adaugă exercițiu</Copy></Pressable><View style={styles.divider} /><Pressable accessibilityRole="button" onPress={() => setPicker('cardio')} style={styles.addButton}><Copy style={styles.actionText}>＋ Adaugă cardio</Copy></Pressable></View>
        </>}
      </>}
    </View>
    {picker && <ExercisePicker workout={workout} initialKind={picker} onClose={() => setPicker(null)} onAdded={exercise => { setPicker(null); setExpanded(exercise.id); }} />}
  </DesignScreen>;
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 18, gap: 10 },
  fill: { flex: 1, minWidth: 0 },
  hero: { backgroundColor: color.forest, borderRadius: 24, padding: 20, overflow: 'hidden', minHeight: 176, boxShadow: '0px 7px 16px rgba(20,83,45,0.16)' },
  heroTitle: { fontFamily: 'JakartaExtraBold', fontSize: 22, lineHeight: 30, letterSpacing: -0.5, color: color.white },
  heroMeta: { fontSize: 12, lineHeight: 18, color: 'rgba(255,255,255,0.76)' },
  heroTime: { fontSize: 36, lineHeight: 43, fontFamily: 'JakartaExtraBold', color: color.white, letterSpacing: -0.6 },
  heroCount: { fontSize: 13, fontFamily: 'JakartaSemiBold', color: color.white },
  menuButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.13)' },
  menuCard: { borderWidth: 1, borderColor: color.line, borderRadius: 18, backgroundColor: color.white, paddingHorizontal: 14 },
  menuItem: { minHeight: 44, justifyContent: 'center' },
  exerciseCard: { borderRadius: 20, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, overflow: 'hidden' },
  expandedCard: { borderColor: '#cbdccf' },
  exerciseHeader: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, minHeight: 78 },
  icon: { width: 40, height: 40, backgroundColor: color.sage, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  exerciseName: { fontFamily: 'JakartaSemiBold', fontSize: 15, lineHeight: 21 },
  meta: { fontSize: 11, lineHeight: 17, color: color.muted },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, alignItems: 'center', marginTop: 5 },
  setPill: { fontSize: 11, lineHeight: 16, paddingVertical: 2, paddingHorizontal: 8, borderWidth: 1, borderColor: color.line, borderRadius: 20, backgroundColor: color.cream, fontFamily: 'JakartaSemiBold' },
  bestPill: { backgroundColor: color.sage, color: color.green, borderColor: color.sage },
  unsaved: { fontSize: 10, color: color.red },
  editor: { borderTopWidth: 1, borderColor: color.line, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 8, gap: 7 },
  tableRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 },
  columnLabel: { fontSize: 9, lineHeight: 14, fontFamily: 'JakartaBold', color: color.muted },
  numberColumn: { width: 28, minHeight: 44, justifyContent: 'center' },
  setNumber: { fontSize: 12, fontFamily: 'JakartaSemiBold', color: color.forest },
  previousColumn: { flex: 1, minWidth: 0 }, previousValue: { fontSize: 11, color: color.muted, lineHeight: 17 },
  inputColumn: { width: 56, textAlign: 'left' },
  setInput: { width: 56, minHeight: 44, paddingHorizontal: 5, borderWidth: 1, borderColor: color.line, borderRadius: 12, backgroundColor: color.cream, textAlign: 'center', fontFamily: 'JakartaSemiBold', fontSize: 13, color: color.ink },
  sageAction: { minHeight: 44, backgroundColor: color.sage, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  actionText: { fontSize: 13, fontFamily: 'JakartaSemiBold', color: color.green, lineHeight: 20, textAlign: 'center' },
  textAction: { minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  error: { fontSize: 12, lineHeight: 18, color: color.red }, saved: { fontSize: 11, color: color.green },
  addActions: { flexDirection: 'row', borderWidth: 1, borderStyle: 'dashed', borderColor: '#cbd8ce', borderRadius: 20, marginTop: 3 },
  addButton: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  divider: { width: 1, backgroundColor: color.line },
  footer: { paddingHorizontal: 20, paddingVertical: 10, backgroundColor: color.cream },
  pressed: { opacity: 0.65 },
});
