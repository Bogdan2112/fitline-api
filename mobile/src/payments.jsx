import { useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Pressable, RefreshControl, StyleSheet, TextInput, View } from 'react-native';
import { data } from './api';
import { DesignScreen } from './DesignScreen';
import { Pagination } from './Pagination';
import { MembershipBackground, membershipThemes } from './MembershipBackground';
import { membershipThemeIndex } from './membershipDisplay';
import { useSession } from './session';
import { useJsonResource } from './useResource';
import { usePagedResource } from './usePagedResource';
import { testCards, validateTestPayment } from './paymentData';
import { Body, Button, Card, color, Copy, Empty, Entry, Notice, Row, Tag } from './ui';

const orderPath = id => `/v1/membership-orders/${id}`;
const amount = order => new Intl.NumberFormat('ro-MD', { style: 'currency', currency: order.currency }).format(order.price_amount / 100);
const statuses = { pending: 'În așteptare', paid: 'Aprobată · test', failed: 'Refuzată · test', cancelled: 'Anulată · test' };

export function TestCheckout({ plan, go }) {
  const { api } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const running = useRef(false);
  const begin = async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      const order = data(await api(`/v1/gyms/${plan.gym_id}/membership-plans/${plan.id}/orders`, { method: 'POST' }));
      go(16, { order: order.id });
    } catch (failure) {
      setError(failure.message);
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  if (!plan.test_payment_available) return <Empty title="Plata de test nu este activată pentru această sală" detail="Poți consulta în continuare abonamentele disponibile." />;
  return <>
    <Card tone="sage">
      <Copy variant="strong">Plată de test · fără bani reali</Copy>
      <Copy variant="small">La pasul următor folosești un card fictiv. Nu se încasează bani și nu ai nevoie de un card bancar real.</Copy>
    </Card>
    <Notice message={error} />
    <Button busy={busy} onPress={begin}>Continuă cu plata de test</Button>
  </>;
}

function TestCardForm({ order, busy, pay, cancel }) {
  const [number, setNumber] = useState(testCards[0].number);
  const [expiry, setExpiry] = useState('12/30');
  const [cvv, setCvv] = useState('123');
  const [error, setError] = useState(null);
  const submit = () => {
    const result = validateTestPayment({ number, expiry, cvv });
    setError(result.error);
    if (!result.body) return;
    Keyboard.dismiss();
    pay(result.body);
  };
  return <>
    <Card tone="sage" style={{ gap: 12 }}>
      <Copy variant="strong">Alege un card fictiv pentru test</Copy>
      <Row style={{ gap: 8 }}>{testCards.map(card => <Pressable key={card.id} accessibilityRole="button"
        accessibilityState={{ selected: number === card.number, disabled: busy }} disabled={busy}
        onPress={() => { setNumber(card.number); setExpiry('12/30'); setCvv('123'); setError(null); }}
        style={({ pressed }) => [styles.cardChoice, number === card.number && styles.cardChoiceSelected, pressed && { opacity: 0.7 }]}>
        <Copy style={[styles.choiceLabel, number === card.number && { color: color.white }]}>{card.label}</Copy>
        <Copy style={[styles.choiceEnding, number === card.number && { color: color.white }]}>•••• {card.ending}</Copy>
      </Pressable>)}</Row>
      <Copy variant="small">Simulare locală Fitline. Nu este o pagină bancară. Folosește doar datele fictive afișate.</Copy>
    </Card>
    <Card style={{ gap: 16 }}>
      <Row style={{ justifyContent: 'space-between' }}><Copy variant="heading">Plată cu cardul</Copy><Tag>TEST</Tag></Row>
      <View style={styles.field}>
        <Copy variant="small">Număr card fictiv</Copy>
        <TextInput accessibilityLabel="Număr card fictiv" autoComplete="off" importantForAutofill="no" textContentType="none"
          keyboardType="number-pad" value={number} editable={!busy} maxLength={19} autoCorrect={false}
          onChangeText={setNumber} placeholder="4242 4242 4242 4242" placeholderTextColor={color.muted} style={styles.input} />
      </View>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={[styles.field, { flex: 1 }]}>
          <Copy variant="small">Expirare · LL/AA</Copy>
          <TextInput accessibilityLabel="Expirare card fictiv" autoComplete="off" importantForAutofill="no" textContentType="none"
            value={expiry} editable={!busy} onChangeText={setExpiry} placeholder="12/30" maxLength={5} style={styles.input} />
        </View>
        <View style={[styles.field, { flex: 1 }]}>
          <Copy variant="small">CVV fictiv</Copy>
          <TextInput accessibilityLabel="CVV fictiv" autoComplete="off" importantForAutofill="no" textContentType="none"
            value={cvv} editable={!busy} onChangeText={setCvv} keyboardType="number-pad" secureTextEntry maxLength={3} style={styles.input} />
        </View>
      </Row>
      <Copy variant="small">Date de test: expirare 12/30 · CVV 123</Copy>
    </Card>
    <Notice message={error} />
    {busy && <Copy variant="small" style={{ textAlign: 'center' }}>Se procesează plata de test…</Copy>}
    <Button busy={busy} onPress={submit}>Plătește {amount(order)} · test</Button>
    <Copy variant="small" style={{ textAlign: 'center' }}>Nu se debitează niciun cont. Abonamentul se activează după confirmarea plății simulate.</Copy>
    <Button kind="secondary" busy={busy} onPress={cancel}>Renunță la plată</Button>
  </>;
}

export function Payment({ actions, go, params }) {
  const { api, invalidateMemberships, setActiveGym } = useSession();
  const resource = useJsonResource(params.order ? orderPath(params.order) : null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const running = useRef(false);
  const order = result?.id === Number(params.order) ? result : resource.value;
  const theme = membershipThemes[membershipThemeIndex(order || {})];
  const submitPayment = async (path, body) => {
    if (running.current || !order) return;
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      const updated = data(await api(orderPath(order.id) + path, { method: 'POST', body }));
      setResult(updated);
      invalidateMemberships();
      if (updated.status === 'paid') setActiveGym(updated.gym.id);
    } catch (failure) {
      setError(failure.message);
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  return <DesignScreen number={16} actions={actions} notice={<Notice message={error || resource.error} retry={resource.error ? resource.reload : undefined} />}>
    <Body>
      <Tag selected>Mod de test · fără bani reali</Tag>
      <Copy variant="title">{order?.status === 'paid' ? 'Abonamentul este activ' : order?.status === 'failed' ? 'Plata a fost refuzată' : order?.status === 'cancelled' ? 'Comandă anulată' : 'Finalizează plata'}</Copy>
      {resource.loading && !order && <ActivityIndicator color={color.green} />}
      {!params.order && <Empty title="Alege mai întâi un abonament" />}
      {order && <>
        <Card tone="green" style={{ backgroundColor: theme.from, borderColor: theme.from, overflow: 'hidden' }}>
          <MembershipBackground theme={theme} />
          <Row style={{ justifyContent: 'space-between' }}><Copy variant="small" style={styles.summaryText}>Comanda #{order.id}</Copy><Tag>{statuses[order.status]}</Tag></Row>
          <Copy variant="heading" style={styles.summaryText}>{order.plan_name}</Copy>
          <Copy style={styles.summaryText}>{order.gym.name}</Copy>
          <Copy variant="small" style={styles.summaryText}>{order.duration_days} zile · activare la aprobarea plății</Copy>
          <Copy variant="title" style={styles.summaryText}>{amount(order)}</Copy>
          <Copy variant="small" style={styles.summaryText}>Sumă simulată. Nu se încasează bani.</Copy>
        </Card>
        {order.status === 'pending' ? <TestCardForm key={order.id} order={order} busy={busy}
          pay={body => submitPayment('/test-payment', body)} cancel={() => submitPayment('/simulate', { outcome: 'cancelled' })} /> : order.status === 'paid' ? <>
          <Copy>Abonamentul de test a fost adăugat în contul tău. Nu ai fost taxat.</Copy>
          <Button onPress={() => go(32, { membership: order.membership_id })}>Vezi abonamentul</Button>
          <Button kind="secondary" onPress={() => go(1, {}, true)}>Mergi la Acasă</Button>
        </> : <>
          <Copy>Nu s-a încasat nicio sumă și nu a fost activat niciun abonament pentru această comandă.</Copy>
          <Button onPress={() => go(15, { gym: order.gym.id, plan: order.membership_plan_id }, true)}>Încearcă din nou</Button>
        </>}
      </>}
      <Button kind="secondary" busy={busy} onPress={() => go(50)}>Istoric plăți</Button>
    </Body>
  </DesignScreen>;
}

const styles = StyleSheet.create({
  summaryText: { color: color.white },
  cardChoice: { flex: 1, minWidth: 0, minHeight: 64, borderRadius: 16, padding: 12, backgroundColor: color.white, borderWidth: 1, borderColor: color.line, gap: 4 },
  cardChoiceSelected: { backgroundColor: color.green, borderColor: color.green },
  choiceLabel: { fontFamily: 'JakartaSemiBold', fontSize: 13, lineHeight: 19, color: color.ink },
  choiceEnding: { fontSize: 12, lineHeight: 18, color: color.muted },
  field: { gap: 6, minWidth: 0 },
  input: { width: '100%', minHeight: 50, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: color.line,
    borderRadius: 14, backgroundColor: color.white, fontFamily: 'JakartaRegular', fontSize: 16, color: color.ink },
});

export function PaymentHistory({ actions, go }) {
  const resource = usePagedResource('/v1/membership-orders?per_page=6', 'membership-orders:', { append: false });
  return <DesignScreen number={50} actions={actions}
    notice={<Notice message={resource.error} retry={resource.reload} />}
    refreshControl={<RefreshControl refreshing={resource.loading} onRefresh={resource.reload} tintColor={color.green} />}>
    <Body>
      <Copy variant="title">Istoric plăți</Copy>
      <Copy variant="small">Comenzile de test nu reprezintă încasări reale.</Copy>
      {resource.loading && !resource.items.length && <ActivityIndicator color={color.green} />}
      {!resource.loading && !resource.error && !resource.items.length && <Empty title="Încă nu ai comenzi" detail="Alege un abonament pentru a testa cumpărarea." />}
      {resource.items.map(order => <View key={order.id} style={{ gap: 6 }}>
        <Entry title={order.plan_name} detail={`${order.gym.name} · ${amount(order)} · ${statuses[order.status]}`}
          onPress={() => go(16, { order: order.id })} />
      </View>)}
      <Pagination page={resource.page} lastPage={resource.lastPage} busy={resource.loading} onChange={resource.goToPage} />
      <Button kind="secondary" onPress={() => go(13, {}, true)}>Înapoi la profil</Button>
    </Body>
  </DesignScreen>;
}
