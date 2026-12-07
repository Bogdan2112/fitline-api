import { Pressable, StyleSheet, View } from 'react-native';
import { pageNumbers } from './paginationData';
import { color, Copy } from './ui';

export function Pagination({ page, lastPage, onChange, busy = false }) {
  if (lastPage <= 1) return null;
  return <View style={styles.container}>
    <View style={styles.pages}>
      <Pressable accessibilityRole="button" accessibilityLabel="Pagina precedentă" disabled={busy || page <= 1} accessibilityState={{ disabled: busy || page <= 1 }} onPress={() => onChange(page - 1)} style={[styles.page, (busy || page <= 1) && styles.disabled]}><Copy>‹</Copy></Pressable>
      {pageNumbers(page, lastPage).map(value => <Pressable key={value} accessibilityRole="button" accessibilityLabel={`Pagina ${value}`} accessibilityState={{ selected: page === value, disabled: busy }} disabled={busy} onPress={() => onChange(value)}
        style={({ pressed }) => [styles.page, page === value && styles.selected, pressed && styles.pressed]}>
        <Copy style={[styles.text, page === value && styles.selectedText]}>{value}</Copy>
      </Pressable>)}
      <Pressable accessibilityRole="button" accessibilityLabel="Pagina următoare" disabled={busy || page >= lastPage} accessibilityState={{ disabled: busy || page >= lastPage }} onPress={() => onChange(page + 1)} style={[styles.page, (busy || page >= lastPage) && styles.disabled]}><Copy>›</Copy></Pressable>
    </View>
    <Copy variant="small">Pagina {page} din {lastPage}</Copy>
  </View>;
}
const styles = StyleSheet.create({
  container: { gap: 6, alignItems: 'center', paddingVertical: 8 },
  pages: { flexDirection: 'row', gap: 4, justifyContent: 'center' },
  page: { minWidth: 44, minHeight: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: color.line, backgroundColor: color.white },
  text: { fontFamily: 'JakartaSemiBold', fontSize: 14 },
  selected: { backgroundColor: color.green, borderColor: color.green },
  selectedText: { color: color.white }, disabled: { opacity: 0.35 }, pressed: { opacity: 0.65 },
});
