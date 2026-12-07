import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { LoadingSession, MobileScreen, sessionDestination } from '../../MobileScreen';
import { screenTitles, tabs } from '../../routeLinks';
import { useSession } from '../../session';

const mainTabs = new Set(Object.values(tabs));

export default function ScreenRoute() {
  const { user, loading, startupError } = useSession();
  const params = useLocalSearchParams();
  if (loading) return <LoadingSession />;
  if (startupError) return <Redirect href="/" />;
  const number = Number(params.number);
  if (!Number.isInteger(number) || !screenTitles[number - 1]) return <Redirect href="/" />;
  const redirect = sessionDestination(number, user);
  if (redirect) return <Redirect href={`/screen/${redirect}`} />;

  const go = (next, nextParams = {}, replace = false) => {
    const target = { pathname: '/screen/[number]', params: { ...nextParams, number: String(next) } };
    if (replace && (mainTabs.has(next) || next === 17)) router.dismissTo(target);
    else if (replace) router.replace(target);
    else router.push(target);
  };
  const back = () => router.canGoBack() ? router.back() : go(user ? 1 : 17, {}, true);
  return <MobileScreen key={JSON.stringify(params)} number={number} params={params} go={go} back={back} />;
}
