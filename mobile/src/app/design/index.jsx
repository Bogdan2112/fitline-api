import { router } from 'expo-router';
import { Gallery } from '../../MobileScreen';

export default function DesignGallery() {
  return <Gallery open={number => router.push(`/design/${number}`)} close={() => router.replace('/')} />;
}
