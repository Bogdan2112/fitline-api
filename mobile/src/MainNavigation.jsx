import { Image } from 'expo-image';
import { createContext } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { tabs } from './routeLinks';
import { color } from './ui';

export const MainNavigationContext = createContext(null);

const icons = {
  Acasă: require('../assets/figma/6aebaacb-6dc7-42a9-9448-3b097b2276a9.svg'),
  Clase: require('../assets/figma/5152fba9-9f99-4aa9-a133-1054c26dd58d.svg'),
  Jurnal: require('../assets/figma/d97d8ca7-3321-471b-b504-5092294904b9.svg'),
  Progres: require('../assets/figma/1f80122c-0d8c-464a-b695-8c54d3aa9269.svg'),
  Profil: require('../assets/figma/2fae418b-7d38-4813-ae39-8e906db49354.svg'),
};

export function MainNavigation({ number, navigate, onLayout }) {
  return <SafeAreaView edges={['bottom']} style={styles.safe} onLayout={onLayout}>
    <View accessibilityRole="tablist" style={styles.bar}>
      {Object.entries(tabs).map(([label, target]) => <Pressable key={target} accessibilityRole="tab"
        accessibilityLabel={label} accessibilityState={{ selected: number === target }}
        onPress={() => navigate(target)} style={({ pressed }) => [styles.tab, number === target && styles.selected, pressed && styles.pressed]}>
        <Image source={icons[label]} accessible={false} style={styles.icon} tintColor={number === target ? color.forest : color.muted} />
        <Text style={[styles.label, number === target && styles.selectedLabel]}>{label}</Text>
      </Pressable>)}
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { backgroundColor: color.cream, alignItems: 'center' },
  bar: { flexDirection: 'row', width: '100%', maxWidth: 440, paddingHorizontal: 8, paddingVertical: 6,
    backgroundColor: color.white, borderWidth: 1, borderColor: color.line, borderTopLeftRadius: 22, borderTopRightRadius: 22,
    boxShadow: '0px -6px 10px rgba(20,83,45,0.18)' },
  tab: { flex: 1, minWidth: 0, minHeight: 52, paddingVertical: 5, gap: 3, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: color.sage },
  icon: { width: 20, height: 20 },
  label: { fontFamily: 'JakartaSemiBold', fontSize: 11, lineHeight: 20, textAlign: 'center', color: color.muted,
    includeFontPadding: Platform.OS === 'android', paddingBottom: 2 },
  selectedLabel: { color: color.forest },
  pressed: { opacity: 0.65 },
});
