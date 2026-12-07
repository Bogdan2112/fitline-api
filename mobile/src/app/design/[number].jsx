import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { MobileScreen } from '../../MobileScreen';
import { screenTitles } from '../../routeLinks';

export default function DesignRoute() {
  const params = useLocalSearchParams();
  const number = Number(params.number);
  if (!Number.isInteger(number) || !screenTitles[number - 1]) return <Redirect href="/design" />;
  const go = (next, options, replace) => {
    const route = { pathname: '/design/[number]', params: { ...options, number: String(next) } };
    if (replace) router.replace(route);
    else router.push(route);
  };
  const back = () => router.canGoBack() ? router.back() : router.replace('/design');
  return <MobileScreen key={number} number={number} params={params} go={go} back={back} preview />;
}
