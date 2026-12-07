import { Stack } from 'expo-router';
import { AppProviders } from '../AppProviders';
import { color } from '../ui';

export default function Layout() {
  return <AppProviders>
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.cream } }} />
  </AppProviders>;
}
