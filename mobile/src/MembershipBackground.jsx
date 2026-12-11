import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import { color } from './ui';

export const membershipThemes = [
  { from: color.forest, background: require('../assets/membership-green.svg') },
  { from: '#c2410c', background: require('../assets/membership-orange.svg') },
  { from: '#115e59', background: require('../assets/membership-teal.svg') },
  { from: '#1e40af', background: require('../assets/membership-blue.svg') },
  { from: '#6b21a8', background: require('../assets/membership-purple.svg') },
  { from: '#92400e', background: require('../assets/membership-brown.svg') },
];

export function MembershipBackground({ theme }) {
  return <Image accessible={false} pointerEvents="none" source={theme.background} contentFit="fill" style={StyleSheet.absoluteFill} />;
}
