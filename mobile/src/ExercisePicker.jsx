import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { data, list } from './api';
import { exerciseSuggestions, cardioSeconds } from './exercisePickerData';
import { useResource } from './useResource';
import { useSession } from './session';
import { color, Copy, Notice, Row } from './ui';

export function ExercisePicker({ workout, onClose, onAdded, initialKind = 'strength' }) {
  const { api, invalidateJournal } = useSession();
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [minutes, setMinutes] = useState('');
  const [kind, setKind] = useState(initialKind);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);
  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);
  const historyLoad = useCallback((get, signal) => get('/v1/progress', { signal }).then(data), []);
  const history = useResource(kind === 'strength' && 'journal:progress', historyLoad);
  const remoteLoad = useCallback((get, signal) => get(`/v1/catalog/exercises?q=${encodeURIComponent(search)}`, { signal }).then(list), [search]);
  const remote = useResource(kind === 'strength' && search.length >= 2 && search === query.trim() && `exercise-autocomplete:${search}`, remoteLoad);
  const suggestions = exerciseSuggestions(history.value || [], search === query.trim() ? remote.value || [] : [], query);
  const add = async suggestion => {
    const name = (suggestion?.name || query).trim();
    if (!name) return setError('Scrie denumirea exercițiului.');
    if (name.length > 255) return setError('Denumirea poate avea maximum 255 de caractere.');
    const seconds = kind === 'cardio' ? cardioSeconds(minutes) : null;
    if (kind === 'cardio' && seconds === null) return setError('Introdu durata în minute, între 1 secundă și 1440 minute.');
    if (running.current) return;
    running.current = true; setBusy(true); setError('');
    try {
      const external = kind === 'strength' && suggestion?.remoteId != null;
      const result = await api(`/v1/workouts/${workout}/exercises${external ? '/from-workoutx' : ''}`, {
        method: 'POST', body: external ? { workoutx_id: String(suggestion.remoteId) } : { name, kind, duration_seconds: seconds },
      });
      invalidateJournal();
      onAdded(data(result));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      running.current = false; setBusy(false);
    }
  };
  return <Modal visible transparent animationType="fade" onRequestClose={() => { if (!busy) onClose(); }}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
      <View style={styles.panel}>
        <Row style={{ justifyContent: 'space-between' }}><Copy variant="heading">Adaugă exercițiu</Copy><Pressable accessibilityRole="button" accessibilityLabel="Închide meniul" disabled={busy} onPress={onClose} style={styles.close}><Copy style={{ fontSize: 23 }}>×</Copy></Pressable></Row>
        <Row style={{ gap: 8 }}>{[['strength', 'Exercițiu'], ['cardio', 'Cardio']].map(([value, label]) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: kind === value }} disabled={busy} onPress={() => { setKind(value); setError(''); }} style={[styles.tab, kind === value && styles.selected]}><Copy style={{ color: kind === value ? color.white : color.green }}>{label}</Copy></Pressable>)}</Row>
        <TextInput autoFocus accessibilityLabel="Denumirea exercițiului" placeholder={kind === 'cardio' ? 'Ex. Alergare pe bandă' : 'Scrie exercițiul…'} value={query} editable={!busy} onChangeText={value => { setQuery(value); setError(''); }} maxLength={255} style={styles.input} returnKeyType="done" onSubmitEditing={() => { if (kind === 'strength') void add(); }} />
        {kind === 'cardio' && <TextInput accessibilityLabel="Durata cardio în minute" placeholder="Durata în minute" keyboardType="decimal-pad" value={minutes} editable={!busy} onChangeText={setMinutes} style={styles.input} />}
        <Notice message={error} />
        {kind === 'strength' && Boolean(query.trim()) && <ScrollView style={{ maxHeight: 240 }} keyboardShouldPersistTaps="handled">
          {suggestions.map(suggestion => <Pressable key={suggestion.key} accessibilityRole="button" accessibilityLabel={`Adaugă ${suggestion.name}`} disabled={busy} onPress={() => void add(suggestion)} style={({ pressed }) => [styles.suggestion, pressed && { backgroundColor: color.sage }]}><View style={{ flex: 1 }}><Copy variant="strong">{suggestion.name}</Copy>{!!suggestion.detail && <Copy variant="small">{suggestion.detail}</Copy>}</View><Copy style={{ color: color.green, fontSize: 22 }}>＋</Copy></Pressable>)}
          {remote.loading && search.length >= 2 && <ActivityIndicator color={color.green} accessibilityLabel="Se caută exerciții" />}
        </ScrollView>}
        <Pressable accessibilityRole="button" accessibilityLabel="Adaugă exercițiul scris" disabled={busy || !query.trim()} onPress={() => void add()} style={[styles.add, (busy || !query.trim()) && { opacity: 0.5 }]}>{busy ? <ActivityIndicator color={color.white} /> : <Copy style={styles.addText}>Adaugă{query.trim() ? ` „${query.trim()}”` : ' exercițiul'}</Copy>}</Pressable>
        {!query.trim() && <Copy variant="small" style={{ textAlign: 'center' }}>Scrie o literă pentru sugestii sau introdu un exercițiu nou.</Copy>}
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#0f1f1766', justifyContent: 'center', padding: 20 },
  panel: { backgroundColor: color.cream, borderRadius: 24, padding: 18, gap: 12, width: '100%', maxWidth: 420, maxHeight: '90%', alignSelf: 'center' },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  input: { minHeight: 48, borderWidth: 1, borderColor: color.line, borderRadius: 16, backgroundColor: color.white, paddingHorizontal: 14, fontFamily: 'JakartaRegular', fontSize: 16, color: color.ink },
  tab: { flex: 1, minHeight: 40, borderRadius: 24, backgroundColor: color.sage, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: color.green },
  suggestion: { minHeight: 52, paddingVertical: 10, paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderColor: color.line },
  add: { minHeight: 48, backgroundColor: color.green, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  addText: { color: color.white, fontFamily: 'JakartaSemiBold', fontSize: 14, textAlign: 'center' },
});
