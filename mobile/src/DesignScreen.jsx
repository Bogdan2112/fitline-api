import { Image } from 'expo-image';
import { Fragment, useContext, useEffect, useMemo, useRef } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { artwork, designs } from './design';
import { tabs } from './routeLinks';
import { color } from './ui';
import { MainNavigationContext } from './MainNavigation';

const cream = '#f9faf8';
const drawerScreen = new Set([7, 9, 21, 22, 23, 30, 31, 34, 37]);
const fixedTopName = /^(Header|Antet detalii sală|Lovable \/ Extension \/ Header)$/;
const sharedBrand = find(designs[55], node => node.id === 'I145:7510;131:5742');

export function textOf(node) {
  if (typeof node === 'string') return node;
  return (node.children || []).map(textOf).filter(Boolean).join(' ').trim();
}

function find(node, predicate) {
  if (typeof node === 'string') return null;
  if (predicate(node)) return node;
  for (const child of node.children || []) {
    const found = find(child, predicate);
    if (found) return found;
  }
  return null;
}

function scaled(style, ratio, kind) {
  if (Platform.OS === 'web' && style.experimental_backgroundImage) {
    const { experimental_backgroundImage: backgroundImage, ...baseStyle } = style;
    style = { ...baseStyle, backgroundImage };
  }
  if (ratio === 1 && kind !== 'text') return style;
  const result = {};
  const lengths = /^(width|height|minWidth|minHeight|left|top|right|bottom|padding.*|gap|letterSpacing|lineHeight|fontSize|border.*Radius)$/;
  for (const [name, value] of Object.entries(style)) {
    result[name] = typeof value === 'number' && lengths.test(name) ? value * ratio : value;
  }
  if (kind === 'text') result.includeFontPadding = style.includeFontPadding ?? false;
  return result;
}

function Layer({ node, context, fieldLabel, tabSelected }) {
  if (typeof node === 'string') return node;
  if (node.kind === 'view' && /^F\s+Fitline$/i.test(textOf(node))) {
    return <Layer node={sharedBrand} context={context} />;
  }
  const { ratio, patches, ignore, input, actions, busy } = context;
  if (ignore.has(node)) return null;
  const patch = patches?.[node.id];
  if (patch === false) return null;
  if (patch && typeof patch === 'object' && 'element' in patch) return patch.element;

  const label = textOf(node);
  const style = scaled({
    ...node.style,
    ...patch?.style,
    ...(tabSelected !== undefined ? { backgroundColor: tabSelected ? color.sage : 'transparent' } : {}),
    ...(context.selectedTabContent && node.kind === 'text' ? { color: color.forest } : {}),
    ...(Platform.OS === 'android' && context.inNavigation && node.kind === 'text'
      ? { lineHeight: Math.max(node.style?.lineHeight || 0, 20), paddingBottom: 2, includeFontPadding: true } : {}),
    ...(Platform.OS === 'android' && tabSelected !== undefined
      ? { height: undefined, minHeight: 52, paddingVertical: 4 } : {}),
  }, ratio, node.kind);
  const field = input?.(node, label, fieldLabel);
  if (field) {
    const innerText = find(node, (child) => child.kind === 'text');
    return (
      <View style={[node.kind === 'text' ? undefined : style, styles.inputContainer]}>
        <TextInput
          autoCapitalize={field.capitalization ?? 'none'}
          autoCorrect={false}
          accessibilityLabel={field.label || fieldLabel || label}
          keyboardType={field.keyboard}
          onChangeText={field.change}
          onSubmitEditing={field.submit}
          placeholder={field.placeholder ?? label}
          placeholderTextColor="#6b7a71"
          secureTextEntry={field.secure}
          style={[styles.input, innerText && scaled(innerText.style, ratio, 'text'), node.kind === 'text' && style, field.style]}
          value={field.value}
        />
      </View>
    );
  }

  const interaction = context.insideControl ? undefined : actions?.(node, label, fieldLabel);
  const childContext = interaction
    ? { ...context, insideControl: true, selectedTabContent: tabSelected }
    : context;
  const replacement = typeof patch === 'string' ? patch : patch?.text;
  const children = typeof replacement === 'string'
    ? replacement
    : node.children?.map((child, index) => (
        <Fragment key={index}>
          <Layer context={childContext} node={child} fieldLabel={node.children[index - 1] && textOf(node.children[index - 1])}
            tabSelected={node === context.navigation && typeof child !== 'string' && Object.hasOwn(tabs, textOf(child))
              ? textOf(child) === context.activeTab : undefined} />
        </Fragment>
      ));

  if (node.kind === 'image') {
    return <Image accessible={false} source={artwork[node.asset]} style={style} contentFit={node.fit || 'contain'} />;
  }
  if (node.kind === 'text') {
    return <Text onPress={busy ? undefined : interaction?.press} accessibilityRole={interaction ? 'link' : undefined}
      accessibilityLabel={interaction?.label} style={style}>{children}</Text>;
  }
  if (interaction) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={interaction.label || label || undefined}
        accessibilityState={{ disabled: Boolean(busy), selected: tabSelected }}
          aria-current={tabSelected ? 'page' : undefined} disabled={busy} hitSlop={5}
        onPress={interaction.press} style={({ pressed }) => [style, pressed && styles.pressed]}>
        {children}
      </Pressable>
    );
  }
  return <View pointerEvents={node.passive ? 'none' : undefined} style={style}>{children}</View>;
}

export function DesignFragment({ number, id, patches, actions }) {
  const window = useWindowDimensions();
  const node = find(designs[number], layer => layer.id === id);
  if (!node) return null;
  return <Layer node={node} context={{
    ratio: Math.min(window.width, 440) / 393, patches, actions, ignore: new Set(),
  }} />;
}

export function DesignScreen({ number, actions, input, patches, children, busy, refreshControl, notice, compact = false, scrollKey, footer, scrollContainerRef }) {
  const navigationLayout = useContext(MainNavigationContext);
  const localScrollRef = useRef(null);
  const scrollRef = scrollContainerRef || localScrollRef;
  useEffect(() => { scrollRef.current?.scrollTo({ y: 0, animated: false }); }, [scrollKey, scrollRef]);
  const window = useWindowDimensions();
  const width = Math.min(window.width, 440);
  const ratio = width / 393;
  const root = designs[number];
  const top = find(root, (node) => fixedTopName.test(node.name || ''));
  const nav = find(root, (node) => /^(Navigation|Lovable \/ Navigation)(\s|$)/.test(node.name || ''));
  const system = find(root, (node) => /^iOS \/ Status bar/.test(node.name || ''));
  const drawer = drawerScreen.has(number) && !children;
  const pinnedHeader = drawer ? null : top;
  const pinnedNav = drawer ? null : nav;
  const sharedNavigation = Boolean(navigationLayout && pinnedNav);
  const safeEdges = Platform.OS === 'android'
    ? (sharedNavigation ? ['left', 'right'] : ['left', 'right', 'bottom'])
    : (sharedNavigation ? ['top', 'left', 'right'] : undefined);
  const ignored = useMemo(() => new Set([pinnedHeader, pinnedNav, system]), [pinnedHeader, pinnedNav, system]);
  const tabRoute = number === 29 ? tabs.Acasă : number;
  const explicitTab = Object.keys(tabs).find(label => tabs[label] === tabRoute);
  const authoredTab = nav?.children?.find(tab => [color.forest, color.sage].includes(tab.style?.backgroundColor));
  const activeTab = explicitTab ?? (authoredTab ? textOf(authoredTab) : undefined);
  const context = { ratio, patches, actions, input, busy, ignore: ignored, navigation: nav, activeTab };
  const fixedContext = { ...context, ignore: new Set() };
  const footerContext = pinnedNav && !drawer
    ? { ...fixedContext, inNavigation: true, patches: { ...patches, [pinnedNav.id]: { style: {
      width: '100%', minHeight: Platform.OS === 'android' ? 68 : 58,
      height: Platform.OS === 'android' ? undefined : 58, paddingBottom: 7,
    } } } }
    : fixedContext;
  return (
    <SafeAreaView style={styles.safe} edges={safeEdges}>
      <KeyboardAvoidingView style={[styles.frame, { width }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {pinnedHeader && <Layer node={pinnedHeader} context={fixedContext} />}
        {notice}
        <ScrollView
          ref={scrollRef}
          style={compact ? styles.compactScroll : undefined}
          contentContainerStyle={compact ? styles.compactContent : styles.scroll}
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          showsVerticalScrollIndicator={false}
        >
          {children || root.children.map((node, index) => (
            <Layer key={index} node={node} context={context} />
          ))}
        </ScrollView>
        {footer}
        {sharedNavigation && <View style={{ height: navigationLayout.height }} />}
        {pinnedNav && !sharedNavigation && <Layer node={pinnedNav} context={footerContext} />}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: cream, alignItems: 'center' },
  frame: { flex: 1, backgroundColor: cream, overflow: 'hidden' },
  scroll: { flexGrow: 1, alignItems: 'stretch' },
  compactScroll: { flex: 1 },
  compactContent: { alignItems: 'stretch' },
  inputContainer: { justifyContent: 'center', flexGrow: 1, alignItems: 'stretch' },
  input: { fontFamily: 'JakartaRegular', fontSize: 15, color: '#0f1f17', padding: 0, minHeight: 24, ...Platform.select({ web: { outlineStyle: 'none' } }) },
  pressed: { opacity: 0.65 },
});
