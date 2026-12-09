import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import {
  PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingSession } from './MobileScreen';
import { SessionProvider } from './session';
import { ClassArtworkProvider } from './ClassArtwork';

export function AppProviders({ children }) {
  const [ready, error] = useFonts({
    JakartaRegular: PlusJakartaSans_400Regular,
    JakartaMedium: PlusJakartaSans_500Medium,
    JakartaSemiBold: PlusJakartaSans_600SemiBold,
    JakartaBold: PlusJakartaSans_700Bold,
    JakartaExtraBold: PlusJakartaSans_800ExtraBold,
  });
  if (!ready && !error) return <LoadingSession />;
  return <SafeAreaProvider>
    <StatusBar style="dark" />
    <ClassArtworkProvider><SessionProvider>{children}</SessionProvider></ClassArtworkProvider>
  </SafeAreaProvider>;
}
