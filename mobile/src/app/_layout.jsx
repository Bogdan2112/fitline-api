import { Stack, router, useGlobalSearchParams, usePathname } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { useMemo, useState } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppProviders } from '../AppProviders';
import { MainNavigation, MainNavigationContext } from '../MainNavigation';
import { getScreenNavigation, isMainTab, navigateToScreen } from '../navigation';
import { designs } from '../design';
import { useSession } from '../session';
import { color } from '../ui';

export default function Layout() {
  return <AppProviders><NavigationLayout /></AppProviders>;
}

function NavigationLayout() {
  const { user } = useSession();
  const params = useGlobalSearchParams();
  const pathname = usePathname();
  const number = Number(params.number);
  const insets = useSafeAreaInsets();
  const [navigationHeight, setNavigationHeight] = useState(66 + insets.bottom);
  const sharedNavigation = Platform.OS !== 'web' && Boolean(user) && /^\/screen\/\d+$/.test(pathname);
  const activeTab = getScreenNavigation(number, designs[number]);
  const navigationContext = useMemo(() => sharedNavigation ? { height: navigationHeight } : null, [sharedNavigation, navigationHeight]);
  return <MainNavigationContext.Provider value={navigationContext}>
    <SafeAreaView style={styles.layout} edges={Platform.OS === 'android' ? ['top'] : []}>
      <View style={styles.content}>
        <Stack screenOptions={({ route }) => ({
          headerShown: false, contentStyle: { backgroundColor: color.cream },
          animation: isMainTab(Number(route.params?.number)) ? 'none' : 'default',
        })} />
      </View>
      {sharedNavigation && <View pointerEvents={activeTab === null ? 'none' : 'auto'}
        accessibilityElementsHidden={activeTab === null} importantForAccessibility={activeTab === null ? 'no-hide-descendants' : 'auto'}
        style={[styles.navigation, { opacity: activeTab === null ? 0 : 1 }]}>
        <MainNavigation number={activeTab} onLayout={event => setNavigationHeight(event.nativeEvent.layout.height)}
          navigate={target => navigateToScreen(router, number, target, {}, true)} />
      </View>}
    </SafeAreaView>
  </MainNavigationContext.Provider>;
}

const styles = StyleSheet.create({
  layout: { flex: 1, backgroundColor: color.cream },
  content: { flex: 1 },
  navigation: { position: 'absolute', bottom: 0, left: 0, right: 0 },
});
