import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { photoUrl } from './api';
import { money } from './exploreData';
import { membershipAccessLabel } from './membershipDisplay';
import { Card, color, Copy, Row } from './ui';

function PlanPhoto({ uri, spacious }) {
  const [failed, setFailed] = useState(false);
  const style = [styles.photo, spacious && styles.largePhoto];
  return uri && !failed ? <Image source={{ uri: photoUrl(uri) }} contentFit="cover" style={style} onError={() => setFailed(true)} accessible={false} /> :
    <View style={[style, styles.placeholder]}><Image source={require('../assets/figma/45d2aefa-5424-47f2-b9ad-0cf6d7ed4bc8.svg')} style={{ width: 24, height: 24 }} accessible={false} /></View>;
}

export function MembershipPlanCard({ plan, gym = plan.gym, go, spacious = false }) {
  const photo = plan.image_url || gym.photo_url || gym.photos?.[0]?.url;
  const access = membershipAccessLabel({ ...plan, gym });
  const price = money(plan.price_amount / 100, plan.currency);
  return <Card onPress={() => go(plan.access_ends_at ? 33 : 32, { gym: gym.id, plan: plan.id })}
    label={`${gym.name}, ${plan.name}, ${price}, ${access}`} style={[styles.card, spacious && styles.largeCard]}>
    <Row style={{ gap: spacious ? 12 : 10 }}>
      <PlanPhoto key={photo || 'placeholder'} uri={photo} spacious={spacious} />
      <View style={{ flex: 1, minWidth: 0, gap: spacious ? 3 : 2 }}>
        <Text numberOfLines={1} style={styles.small}>{gym.name}</Text>
        <Text numberOfLines={1} style={[styles.title, spacious && { fontSize: 15, lineHeight: 22 }]}>{plan.name.replace(' — ', ' · ')}</Text>
        <Text numberOfLines={1} style={[styles.small, { fontSize: 11 }]}>{access}</Text>
      </View>
      <Copy style={[styles.price, spacious && { fontSize: 17 }]}>{price}</Copy>
      <Image source={require('../assets/figma/f5577092-5ece-4e25-bac6-d6f5f858d60d.svg')} style={{ width: 16, height: 16, opacity: 0.65 }} accessible={false} />
    </Row>
  </Card>;
}

const styles = StyleSheet.create({
  card: { padding: 12, borderRadius: 24, minHeight: 84 },
  largeCard: { padding: 14, minHeight: 100, justifyContent: 'center' },
  photo: { width: 52, height: 56, borderRadius: 15 },
  largePhoto: { width: 60, height: 64, borderRadius: 16 },
  placeholder: { backgroundColor: color.sage, alignItems: 'center', justifyContent: 'center' },
  small: { fontSize: 12, lineHeight: 18, color: color.muted },
  title: { fontFamily: 'JakartaBold', fontSize: 14, lineHeight: 21, color: color.ink },
  price: { fontFamily: 'JakartaExtraBold', fontSize: 16, lineHeight: 24, color: color.green, flexShrink: 0, maxWidth: 100 },
});
