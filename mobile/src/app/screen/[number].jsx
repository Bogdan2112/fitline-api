import { Redirect, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, Platform } from 'react-native';
import { LoadingSession, MobileScreen, sessionDestination } from '../../MobileScreen';
import { screenTitles } from '../../routeLinks';
import { useSession } from '../../session';
import { handleMainTabBack, navigateToScreen } from '../../navigation';

export default function ScreenRoute() {
  const { user, loading, startupError } = useSession();
  const params = useLocalSearchParams();
  const number = Number(params.number);
  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'android' || !user || loading) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => handleMainTabBack(router, number));
    return () => subscription.remove();
  }, [number, user, loading]));
  if (loading) return <LoadingSession />;
  if (startupError) return <Redirect href="/" />;
  if (!Number.isInteger(number) || !screenTitles[number - 1]) return <Redirect href="/" />;
  const redirect = sessionDestination(number, user);
  if (redirect) return <Redirect href={`/screen/${redirect}`} />;

  const go = (next, nextParams = {}, replace = false) => {
    navigateToScreen(router, number, next, nextParams, replace);
  };
  const back = () => router.canGoBack() ? router.back() : go(user ? 1 : 17, {}, true);
  return <MobileScreen key={JSON.stringify(params)} number={number} params={params} go={go} back={back} />;
}
