import { Redirect } from 'expo-router';
import { DesignScreen } from '../DesignScreen';
import { LoadingSession } from '../MobileScreen';
import { useSession } from '../session';
import { Body, Button, Copy } from '../ui';

export default function Index() {
  const { user, loading, startupError, restore, clear } = useSession();
  if (loading) return <LoadingSession />;
  if (startupError) return <DesignScreen number={17}>
    <Body>
      <Copy variant="title">Fitline</Copy>
      <Copy>{startupError}</Copy>
      <Button onPress={restore}>Încearcă din nou</Button>
      <Button kind="secondary" onPress={async () => { await clear(); await restore(); }}>Înapoi la autentificare</Button>
    </Body>
  </DesignScreen>;
  return <Redirect href={`/screen/${user ? 1 : 17}`} />;
}
