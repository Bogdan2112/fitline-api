import { Image } from 'expo-image';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

export const color = {
  cream: '#f9faf8', white: '#fff', ink: '#0f1f17', muted: '#6b7a71', line: '#e6eae5',
  forest: '#14532d', green: '#166534', sage: '#e3eee6', mint: '#d5f3e9', red: '#a92f22', amber: '#ffedd5',
};

export function Copy({ children, variant, style }) {
  return <Text style={[styles.text, styles[variant], style]}>{children}</Text>;
}

export function Body({ children }) {
  return <View style={styles.body}>{children}</View>;
}

export function Row({ children, style }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

export function Card({ children, tone, onPress, label, style }) {
  const combined = [styles.card, tone === 'green' && styles.greenCard, tone === 'sage' && styles.sageCard, style];
  if (!onPress) return <View style={combined}>{children}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={label}
    onPress={onPress} style={({ pressed }) => [...combined, pressed && styles.pressed]}>{children}</Pressable>;
}

export function Button({ children, onPress, kind = 'primary', busy = false }) {
  return <Pressable accessibilityRole="button" disabled={busy} accessibilityState={{ disabled: busy }}
    onPress={onPress} style={({ pressed }) => [styles.button, styles[kind], pressed && styles.pressed]}>
    {busy ? <ActivityIndicator color={kind === 'primary' ? color.white : color.green} /> :
      <Copy style={[styles.buttonLabel, kind === 'primary' ? styles.buttonLight : kind === 'danger' ? styles.buttonDanger : styles.buttonText]}>{children}</Copy>}
  </Pressable>;
}

export function Field({ label, value, change, placeholder, keyboard, onSubmit, secure = false }) {
  return <View style={styles.fieldWrap}>
    <Copy variant="small">{label}</Copy>
    <TextInput accessibilityLabel={label} value={value} onChangeText={change} placeholder={placeholder}
      keyboardType={keyboard} placeholderTextColor={color.muted} autoCorrect={false}
      autoCapitalize={keyboard ? 'none' : 'sentences'} secureTextEntry={secure}
      onSubmitEditing={onSubmit} style={styles.field} />
  </View>;
}

export function DeleteConfirmation({ name, onCancel, onConfirm }) {
  const details = {
    'săptămâna': 'Toate antrenamentele, exercițiile și seturile din această săptămână vor fi șterse.',
    'antrenamentul': 'Exercițiile și seturile din acest antrenament vor fi șterse.',
    'exercițiul': 'Exercițiul și toate seturile lui vor fi șterse.',
    'setul': 'Greutatea și repetările înregistrate pentru acest set vor fi șterse.',
  };
  return <Modal visible={Boolean(name)} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={styles.dialogBackdrop}>
      <ScrollView accessibilityViewIsModal contentContainerStyle={styles.dialog} style={styles.dialogScroll} bounces={false}>
        <View accessible={false} style={styles.deleteIcon}>
          <View style={styles.binHandle} /><View style={styles.binLid} />
          <View style={styles.binBody}><View style={styles.binLine} /><View style={styles.binLine} /></View>
        </View>
        <View style={styles.dialogCopy}>
          <Copy variant="heading" style={styles.dialogTitle}>Ștergi {name}?</Copy>
          <Copy style={styles.dialogDescription}>{details[name]}</Copy>
          <Copy variant="small" style={styles.dialogHint}>Această acțiune nu poate fi anulată.</Copy>
        </View>
        <Pressable accessibilityRole="button" onPress={onConfirm} style={({ pressed }) => [styles.deleteAction, pressed && styles.pressed]}>
          <Copy style={[styles.buttonLabel, styles.buttonLight]}>Da, șterge {name}</Copy>
        </Pressable>
        <Button kind="secondary" onPress={onCancel}>Păstrează {name}</Button>
      </ScrollView>
    </View>
  </Modal>;
}

export function Tag({ children, selected = false, onPress }) {
  const style = [styles.tag, selected && styles.tagSelected];
  const content = <Copy variant="small" style={selected && styles.tagText}>{children}</Copy>;
  return onPress
    ? <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress}
        style={({ pressed }) => [...style, styles.tagButton, pressed && styles.pressed]}>{content}</Pressable>
    : <View style={style}>{content}</View>;
}

export function FilterBar({ children }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
    contentContainerStyle={styles.filters}>{children}</ScrollView>;
}

export function Entry({ title, detail, onPress, leading, trailing }) {
  return <Card onPress={onPress} label={title}>
    <Row>
      {leading && <View style={styles.leading}>{leading}</View>}
      <View style={styles.fill}>
        <Copy variant="strong">{title}</Copy>
        {detail ? <Copy variant="small">{detail}</Copy> : null}
      </View>
      {trailing ?? (onPress && <Copy style={styles.chevron}>›</Copy>)}
    </Row>
  </Card>;
}

export function Empty({ title, detail }) {
  return <Card tone="sage">
    <Copy variant="strong">{title}</Copy>
    {detail && <Copy variant="small">{detail}</Copy>}
  </Card>;
}

export function Photo({ uri, style, label }) {
  if (!uri) return null;
  return <Image accessibilityLabel={label} source={{ uri }} style={[styles.photo, style]} contentFit="cover" />;
}

export function Notice({ message, retry }) {
  if (!message) return null;
  return <View accessibilityLiveRegion="polite" style={styles.notice}>
    <Copy>{message}</Copy>
    {retry && <Pressable onPress={retry} accessibilityRole="button" hitSlop={8}>
      <Copy variant="link">Încearcă din nou</Copy>
    </Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  body: { padding: 20, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { fontFamily: 'JakartaRegular', fontSize: 15, lineHeight: 22, color: color.ink },
  title: { fontFamily: 'JakartaExtraBold', fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },
  heading: { fontFamily: 'JakartaBold', fontSize: 18, lineHeight: 26 },
  strong: { fontFamily: 'JakartaBold' },
  small: { fontSize: 13, lineHeight: 20, color: color.muted },
  link: { fontFamily: 'JakartaSemiBold', color: color.green },
  card: { backgroundColor: color.white, borderRadius: 24, padding: 16, gap: 8, borderWidth: 1, borderColor: color.line },
  greenCard: { backgroundColor: color.forest, borderColor: color.forest },
  sageCard: { backgroundColor: color.sage, borderColor: color.sage },
  button: { minHeight: 48, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 18, borderRadius: 30, borderWidth: 1 },
  primary: { backgroundColor: color.green, borderColor: color.green },
  secondary: { backgroundColor: color.white, borderColor: color.line },
  danger: { backgroundColor: color.white, borderColor: color.red },
  buttonLabel: { width: '100%', textAlign: 'center', flexShrink: 1 },
  buttonText: { color: color.green, fontFamily: 'JakartaSemiBold' },
  buttonLight: { color: color.white, fontFamily: 'JakartaSemiBold' },
  buttonDanger: { color: color.red, fontFamily: 'JakartaSemiBold' },
  fieldWrap: { gap: 6 },
  field: { minHeight: 48, paddingHorizontal: 16, borderWidth: 1, borderColor: color.line, borderRadius: 16,
    color: color.ink, backgroundColor: color.white, fontFamily: 'JakartaRegular', fontSize: 15, ...Platform.select({ web: { outlineStyle: 'none' } }) },
  tag: { alignSelf: 'flex-start', backgroundColor: color.sage, borderRadius: 20, paddingVertical: 4, paddingHorizontal: 12 },
  tagSelected: { backgroundColor: color.green },
  tagButton: { minHeight: 44, justifyContent: 'center' },
  tagText: { color: color.white },
  filters: { gap: 8, alignItems: 'center' },
  leading: { alignItems: 'center', justifyContent: 'center', backgroundColor: color.sage, borderRadius: 22, minWidth: 44, minHeight: 44 },
  fill: { flex: 1, gap: 2 },
  chevron: { color: color.green, fontSize: 23 },
  notice: { marginHorizontal: 20, marginVertical: 8, padding: 12, backgroundColor: color.amber, borderRadius: 14, gap: 4 },
  photo: { width: '100%', height: 205, borderRadius: 22 },
  pressed: { opacity: 0.65 },
  dialogBackdrop: { flex: 1, backgroundColor: 'rgba(15,31,23,0.48)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  dialogScroll: { width: '100%', maxWidth: 360, maxHeight: '90%', flexGrow: 0, borderRadius: 28, backgroundColor: color.white },
  dialog: { padding: 24, gap: 12 },
  deleteIcon: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#fceeea', alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  binHandle: { width: 10, height: 5, borderWidth: 2, borderBottomWidth: 0, borderColor: color.red, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  binLid: { width: 26, height: 2, backgroundColor: color.red, borderRadius: 1, marginBottom: 3 },
  binBody: { width: 20, height: 20, borderWidth: 2, borderTopWidth: 0, borderColor: color.red, borderBottomLeftRadius: 4, borderBottomRightRadius: 4, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 },
  binLine: { width: 2, height: 10, borderRadius: 1, backgroundColor: color.red },
  dialogCopy: { gap: 10, marginBottom: 12 },
  dialogTitle: { textAlign: 'center', fontSize: 23, lineHeight: 30 },
  dialogDescription: { textAlign: 'center', color: color.muted },
  dialogHint: { textAlign: 'center', fontSize: 12 },
  deleteAction: { minHeight: 50, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 26, backgroundColor: color.red, justifyContent: 'center', alignItems: 'center' },
});
