import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, View } from 'react-native';
import { data, list } from './api';
import { DesignFragment, DesignScreen } from './DesignScreen';
import { useSession } from './session';
import { useResource } from './useResource';
import { ProgressRow, Segments } from './progress';
import { duration, shortDate } from './progressData';
import { usePagedResource } from './usePagedResource';
import { Pagination } from './Pagination';
import { WorkoutDetail } from './workoutDetail';
import { ExercisePicker } from './ExercisePicker';
import { Body, Button, Card, color, Copy, DeleteConfirmation, Empty, Entry, Field, FilterBar, Notice, Row, Tag } from './ui';

const weekPath = id => `/v1/weeks/${id}`;
const workoutPath = id => `/v1/workouts/${id}`;
const exercisePath = id => `/v1/exercises/${id}`;
const setPath = id => `/v1/sets/${id}`;
const date = value => value && new Date(value).toLocaleDateString('ro-RO', { day: 'numeric', month: 'short', year: 'numeric' });
const volume = value => new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 }).format(Number(value ?? 0));
const panel = element => ({ element });
const setCount = workout => workout.exercises?.reduce((sum, exercise) => sum + (exercise.sets?.length || 0), 0) ?? 0;

function useMutation() {
  const { api, invalidateJournal } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const running = useRef(false);
  const [deletion, setDeletion] = useState(null);

  const execute = async (path, method, body, done) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      const result = await api(path, { method, body });
      invalidateJournal();
      done?.(data(result));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
      running.current = false;
    }
  };
  const confirmDelete = (name, onConfirm) => setDeletion({ name, onConfirm });
  const confirmation = deletion && <DeleteConfirmation name={deletion.name} onCancel={() => setDeletion(null)} onConfirm={() => {
    setDeletion(null);
    deletion.onConfirm();
  }} />;
  return { execute, busy, error, setError, confirmDelete, confirmation };
}

function JournalScreen({ number, actions, resource, mutation, children, patches, input, scrollKey }) {
  return <><DesignScreen number={number} actions={actions} busy={mutation?.busy} patches={patches} input={input} scrollKey={scrollKey}
    notice={<Notice message={mutation?.error || resource?.error} retry={resource?.error && !mutation?.error ? resource.reload : undefined} />}
    refreshControl={resource ? <RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={color.green} /> : undefined}>
    {children}
  </DesignScreen>{mutation?.confirmation}</>;
}

export function Journal({ actions, go }) {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [showYears, setShowYears] = useState(false);
  const resource = usePagedResource(`/v1/journal/weeks?year=${year}&per_page=6`, 'journal:history', { append: false });
  const weeks = resource.items;
  const current = resource.value?.meta?.current_week;
  const title = week => week.name.startsWith('Demo · ') ? 'Rutina săptămânală' : week.name;
  const span = week => `${shortDate(week.starts_on + 'T12:00:00')} – ${shortDate(week.ends_on + 'T12:00:00')} ${week.ends_on.slice(0, 4)}`;
  return <JournalScreen number={8} actions={actions} resource={resource} scrollKey={`${year}-${resource.page}`}>
    <Body>
      <Row style={{ justifyContent: 'space-between' }}>
        <Copy variant="title" style={{ flex: 1, fontSize: 23, lineHeight: 32 }}>Jurnal antrenamente</Copy>
        <Pressable accessibilityRole="button" accessibilityLabel="Alege anul" accessibilityState={{ expanded: showYears }} onPress={() => setShowYears(!showYears)}
          style={{ borderWidth: 1, borderColor: color.line, borderRadius: 24, paddingHorizontal: 14, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: color.white }}>
          <Copy variant="strong">{year}</Copy>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ transform: [{ rotate: showYears ? '-90deg' : '90deg' }] }}>
            <DesignFragment number={38} id="131:5736" />
          </View>
        </Pressable>
      </Row>
      {showYears && <FilterBar>{Array.from({ length: 10 }, (_, index) => currentYear - index).map(value =>
        <Tag key={value} selected={year === value} onPress={() => { setYear(value); setShowYears(false); }}>{value}</Tag>)}</FilterBar>}
      {current && <Button busy={resource.loading} onPress={() => go(19, { week: current.id, name: current.name })}>Începe antrenamentul</Button>}
      {resource.loading && !weeks.length && <ActivityIndicator color={color.green} accessibilityLabel="Se încarcă jurnalul" />}
      <Copy variant="heading">Săptămâna curentă</Copy>
      {!current && !resource.loading && !resource.error && <Card tone="sage">
        <Copy variant="strong">Încă nu ai început săptămâna</Copy>
        <Copy variant="small">Alege o denumire pentru săptămâna aceasta. Perioada de luni până duminică se stabilește automat.</Copy>
        <Button onPress={() => go(9)}>Începe săptămâna</Button>
      </Card>}
      {current && <>
        <Card style={{ borderTopColor: color.green, borderTopWidth: 4 }}>
          <Row style={{ justifyContent: 'space-between' }}><Copy variant="heading" style={{ flex: 1 }}>{title(current)}</Copy><Tag>În curs</Tag></Row>
          <Copy variant="small">{span(current)} · {current.workouts_count} {current.workouts_count === 1 ? 'antrenament' : 'antrenamente'}</Copy>
          <Row style={{ gap: 5 }}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((label, index) => <View key={index} style={{ flex: 1, gap: 4, alignItems: 'center' }}>
            <View style={{ height: 5, width: '100%', borderRadius: 8, backgroundColor: current.active_days.includes(index + 1) ? color.green : color.sage }} /><Copy variant="small" style={{ fontSize: 10 }}>{label}</Copy>
          </View>)}</Row>
          {current.workouts.map(workout => <ProgressRow key={workout.id} title={workout.name}
            detail={`${shortDate(workout.created_at)} · ${duration(workout.duration_seconds)} · ${workout.exercises_count} exerciții`}
            onPress={() => go(26, { workout: workout.id })} />)}
          <Pressable accessibilityRole="button" accessibilityLabel="Vezi antrenamentele săptămânii" onPress={() => go(27, { week: current.id })} style={{ paddingVertical: 8 }}><Copy variant="link">Vezi săptămâna ›</Copy></Pressable>
        </Card>
      </>}
      <Row style={{ justifyContent: 'space-between' }}><Copy variant="heading">Istoric săptămâni</Copy><Copy variant="small">{resource.total} săptămâni</Copy></Row>
      {!weeks.length && !resource.loading && !resource.error && <Empty title="Jurnalul tău este gol în acest an" detail="Alege alt an sau creează o săptămână." />}
      {weeks.filter(week => week.id !== current?.id).map(week => <Card key={week.id} onPress={() => go(27, { week: week.id })} label={title(week)}>
        <Row><View style={{ flex: 1, gap: 4 }}><Copy variant="strong">{title(week)}</Copy><Copy variant="small">{span(week)}</Copy>
          <Copy style={{ color: color.green, fontSize: 13 }}>{week.workouts_count} {week.workouts_count === 1 ? 'antrenament' : 'antrenamente'}{week.duration_seconds == null ? '' : ` · ${duration(week.duration_seconds)} total`}</Copy></View><Copy style={{ color: color.green }}>›</Copy></Row>
      </Card>)}
      <Pagination page={resource.page} lastPage={resource.lastPage} busy={resource.loading} onChange={resource.goToPage} />
      {resource.loading && weeks.length > 0 && <ActivityIndicator color={color.green} />}
      <Entry title="Istoric activitate" onPress={() => go(28)} />
    </Body>
  </JournalScreen>;
}

export function WeekForm({ actions, go, back, params }) {
  const [name, setName] = useState(String(params.name || ''));
  const mutation = useMutation();
  const load = useCallback((api, signal) => api('/v1/journal/weeks?per_page=2', { signal }).then(list), []);
  const resource = useResource('journal:weeks', load);
  const submit = () => {
    if (!name.trim()) return mutation.setError('Introdu denumirea săptămânii.');
    void mutation.execute(params.week ? weekPath(params.week) : '/v1/weeks', params.week ? 'PUT' : 'POST', { name: name.trim() }, week => {
      if (params.week) back();
      else if (params.start) go(19, { week: week.id, name: week.name }, true);
      else go(27, { week: week.id }, true);
    });
  };
  const patches = {
    '113:2617': panel(<View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: '100%', gap: 10 }}>
      {(resource.value || []).slice(0, 2).map(week => <Entry key={week.id} title={week.name} detail={`${week.workouts_count} antrenamente`} />)}
    </View>),
    '113:2629': false,
    '113:2641': false,
    '113:2653': false,
    '113:2673': params.week ? 'Editează săptămâna' : 'O săptămână nouă',
    '113:2680': false,
    '113:2681': false,
    '113:2685': false,
    '115:1843': mutation.busy ? 'Se salvează…' : params.week ? 'Salvează modificările' : params.start ? 'Începe antrenamentul' : 'Creează săptămâna',
  };
  const formActions = (node, label) => {
    if (node.id === '115:1842') return { press: submit, label: 'Salvează săptămâna' };
    if (node.id === '113:2695') return { press: back, label: 'Renunță' };
    if (node.id === '113:2615') return undefined;
    return actions(node, label);
  };
  const input = node => node.id === '113:2678' ? {
    label: 'Denumirea săptămânii', placeholder: 'Ex. Revenire la sală', value: name, change: setName,
    submit, capitalization: 'sentences', style: {
      position: 'relative', width: '100%', minWidth: 0, height: '100%',
      left: undefined, top: undefined, fontSize: 16, lineHeight: 24,
      includeFontPadding: false, textAlignVertical: 'center', color: color.ink,
    },
  } : undefined;
  return <JournalScreen number={9} actions={formActions} mutation={mutation} input={input} patches={patches} />;
}

export function Week({ actions, go, params }) {
  const [workoutPage, setWorkoutPage] = useState(1);
  const week = params.week;
  const mutation = useMutation();
  const load = useCallback(async (api, signal) => {
    const [record, workouts] = await Promise.all([
      api(weekPath(week), { signal }).then(data),
      api(weekPath(week) + '/workouts', { signal }).then(list),
    ]);
    return { ...record, workouts };
  }, [week]);
  const resource = useResource(week && `journal:week-${week}`, load);
  const record = resource.value;
  return <JournalScreen number={27} actions={actions} resource={resource} mutation={mutation} scrollKey={`${week}-${workoutPage}`}>
    <Body>
      {record && <>
        <Copy variant="title">{record.name}</Copy>
        <Copy variant="small">{record.workouts.length} antrenamente</Copy>
        <Button onPress={() => go(19, { week, name: record.name })}>Adaugă antrenament</Button>
        {record.workouts.slice((workoutPage - 1) * 6, workoutPage * 6).map(workout => <Entry key={workout.id} title={workout.name} detail={date(workout.created_at)}
          onPress={() => go(26, { workout: workout.id })} />)}
        <Pagination page={workoutPage} lastPage={Math.ceil(record.workouts.length / 6)} onChange={setWorkoutPage} />
        <Button kind="secondary" onPress={() => go(9, { week, name: record.name })}>Editează săptămâna</Button>
        <Button kind="danger" onPress={() => mutation.confirmDelete('săptămâna', () => mutation.execute(weekPath(week), 'DELETE', undefined, () => go(8, {}, true)))}>
          Șterge săptămâna
        </Button>
      </>}
    </Body>
  </JournalScreen>;
}

export function WorkoutForm({ number, actions, go, back, params }) {
  const [name, setName] = useState(String(params.title || ''));
  const mutation = useMutation();
  const editing = Boolean(params.workout);
  const load = useCallback((api, signal) => api(workoutPath(params.workout), { signal }).then(data), [params.workout]);
  const resource = useResource(number === 24 && `journal:workout-${params.workout}`, load);
  const create = (destination) => {
    if (!name.trim()) return mutation.setError('Introdu denumirea antrenamentului.');
    const path = editing ? workoutPath(params.workout) : weekPath(params.week) + '/workouts';
    void mutation.execute(path, editing ? 'PUT' : 'POST', { name: name.trim() }, workout => {
      if (editing && number === 19) back();
      else go(destination, { workout: workout.id, title: workout.name }, true);
    });
  };

  const workout = resource.value;
  const patches = {
    '131:5741': number === 19 && editing ? 'Editează antrenamentul' : undefined,
    '132:5949': editing ? 'Actualizează denumirea din jurnal.' : 'Alege un nume și adaugă exercițiile.',
    '131:5755': number === 19
      ? (params.name ? { style: { height: undefined, alignItems: 'center' } } : false) : undefined,
    '131:5758': number === 19 ? `Săptămâna: ${params.name || ''}` : 'Volum total: greutate × repetări pentru seturile înregistrate.',
    '132:5958': false,
    '131:5749': number === 19 && editing ? false : undefined,
    '115:1843': mutation.busy ? 'Se salvează…' : number === 19 && editing ? 'Salvează modificările' : undefined,
    '132:6295': panel(<View style={{ width: '100%', gap: 10 }}>
      <Copy variant="heading">Exerciții efectuate</Copy>
      {(workout?.exercises || []).map(exercise => <Entry key={exercise.id} title={exercise.name} detail={exercise.kind === 'cardio' ? `Cardio · ${duration(exercise.duration_seconds)}` : `${exercise.sets.length} seturi`} />)}
    </View>),
    ...(number === 24 ? {
      '132:6281': panel(<View style={{ width: '100%' }}><Card tone="sage">
        <Copy variant="heading">{volume(workout?.volume)} kg</Copy>
        <Copy variant="small">Volum total · {workout ? setCount(workout) : 0} seturi</Copy>
      </Card></View>),
    } : {}),
  };
  const formActions = (node, label) => {
    if (node.id === '115:1842') return { press: () => create(number === 24 ? 25 : 20), label: 'Salvează antrenamentul' };
    if (node.id === '131:5749' && number === 19) return { press: () => create(10), label: 'Adaugă exercițiu' };
    return actions(node, label);
  };
  const input = (node, label, preceding) => node.id === '131:5753' ? {
    label: preceding || 'Denumirea antrenamentului', placeholder: 'Ex. Upper body A', value: name, change: setName,
    capitalization: 'sentences',
  } : undefined;
  return <JournalScreen number={number} actions={formActions} mutation={mutation}
    resource={number === 24 ? resource : undefined} input={input} patches={patches} />;
}

export function Workout(props) {
  const mutation = useMutation();
  return <><WorkoutDetail {...props} mutation={mutation} onDelete={() => mutation.confirmDelete('antrenamentul', () =>
    mutation.execute(workoutPath(props.params.workout), 'DELETE', undefined, () => props.go(8, {}, true)))} />{mutation.confirmation}</>;
}

export function SetForm({ actions, back, params, development }) {
  const [kg, setKg] = useState('');
  const [reps, setReps] = useState('');
  const mutation = useMutation();
  const id = params.set;
  const load = useCallback((api, signal) => api(setPath(id), { signal }).then(data), [id]);
  const resource = useResource(id && `journal:set-${id}`, load);
  const current = resource.value;
  const [changedKg, setChangedKg] = useState(false);
  const [changedReps, setChangedReps] = useState(false);
  const kgValue = changedKg ? kg : String(current?.kg ?? '');
  const repsValue = changedReps ? reps : String(current?.reps ?? '');
  const submit = () => {
    const weight = Number(kgValue.replace(',', '.'));
    const repeats = Number(repsValue);
    if (!kgValue.trim() || !Number.isFinite(weight) || weight < 0 || !Number.isInteger(repeats) || repeats < 1) {
      return mutation.setError('Introdu o greutate validă și cel puțin o repetare.');
    }
    const endpoint = id ? setPath(id) : exercisePath(params.exercise) + '/sets';
    void mutation.execute(endpoint, id ? 'PATCH' : 'POST', { kg: weight, reps: repeats }, back);
  };
  return <JournalScreen number={21} actions={actions} resource={id ? resource : undefined} mutation={mutation}>
    <Body>
      <Copy variant="title">{id ? 'Editează setul' : 'Înregistrează setul'}</Copy>
      <Copy>{params.name}</Copy>
      <Field label="Greutate (kg)" value={kgValue} change={value => { setChangedKg(true); setKg(value); }} keyboard="decimal-pad" />
      <Field label="Repetări" value={repsValue} change={value => { setChangedReps(true); setReps(value); }} keyboard="number-pad" />
      <Entry title="Note de execuție" detail="Opțional" onPress={development} />
      <Button onPress={submit} busy={mutation.busy || (Boolean(id) && !current)}>Salvează setul</Button>
      {id && <Button kind="danger" onPress={() => mutation.confirmDelete('setul', () => mutation.execute(setPath(id), 'DELETE', undefined, back))}>Șterge setul</Button>}
      <Button kind="secondary" onPress={back}>Renunță</Button>
    </Body>
  </JournalScreen>;
}

export function Catalog({ actions, go, params }) {
  const finish = () => go(params.returnToWorkout ? 26 : 20, { workout: params.workout }, true);
  return <DesignScreen number={10} actions={actions}>
    <Body><Copy variant="heading">Adaugă exercițiu</Copy></Body>
    <ExercisePicker workout={params.workout} onClose={finish} onAdded={finish} />
  </DesignScreen>;
}
export function ExerciseForm({ actions, back, params }) {
  const id = params.exercise;
  const [name, setName] = useState(null);
  const [kindChoice, setKindChoice] = useState(null);
  const [minutes, setMinutes] = useState(null);
  const mutation = useMutation();
  const load = useCallback((api, signal) => api(exercisePath(id), { signal }).then(data), [id]);
  const resource = useResource(id && `journal:exercise-${id}`, load);
  const current = resource.value;
  const kind = kindChoice ?? current?.kind ?? params.kind ?? 'strength';
  const nameValue = name ?? current?.name ?? params.name ?? '';
  const minutesValue = minutes ?? (current?.duration_seconds ? String(current.duration_seconds / 60) : '');
  const submit = () => {
    if (!nameValue.trim()) return mutation.setError('Introdu denumirea exercițiului.');
    const seconds = Math.round(Number(minutesValue.replace(',', '.')) * 60);
    if (kind === 'cardio' && (!Number.isFinite(seconds) || seconds < 1 || seconds > 86400)) return mutation.setError('Introdu o durată între 1 secundă și 1440 minute.');
    void mutation.execute(id ? exercisePath(id) : workoutPath(params.workout) + '/exercises',
      id ? 'PUT' : 'POST', { name: nameValue.trim(), kind, duration_seconds: kind === 'cardio' ? seconds : null }, back);
  };
  return <JournalScreen number={23} actions={actions} mutation={mutation} resource={id ? resource : undefined}>
    <Body>
      <Copy variant="title">{id ? 'Editează exercițiul' : kind === 'cardio' ? 'Adaugă cardio' : 'Exercițiu personalizat'}</Copy>
      <Segments options={[["strength", 'Forță'], ["cardio", 'Cardio']]} value={kind} onChange={setKindChoice} />
      <Field label="Denumire" value={nameValue} change={setName} placeholder={kind === 'cardio' ? 'Ex. Alergare pe bandă' : 'Ex. Ramat la aparat'} onSubmit={submit} />
      {kind === 'cardio' && <><Field label="Durată (minute)" value={minutesValue} change={setMinutes} keyboard="decimal-pad" placeholder="Ex. 20 sau 2,5" onSubmit={submit} />
        <Copy variant="small">Înregistrează timpul efectuat. Pentru cardio nu se adaugă greutăți sau repetări.</Copy></>}
      <Button onPress={submit} busy={mutation.busy || (Boolean(id) && !current)}>Salvează exercițiul</Button>
      {id && <Button kind="danger" onPress={() => mutation.confirmDelete('exercițiul', () => mutation.execute(exercisePath(id), 'DELETE', undefined, back))}>Șterge exercițiul</Button>}
      <Button kind="secondary" onPress={back}>Renunță</Button>
    </Body>
  </JournalScreen>;
}

export { Progress as Activity } from './progress';
