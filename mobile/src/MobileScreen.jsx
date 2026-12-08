import { useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, View } from 'react-native';
import { request } from './api';
import { ClassDetail, Classes, Gym, Home, Memberships, Plan, Profile, Trainer } from './club';
import { Explore } from './explore';
import { DesignScreen } from './DesignScreen';
import { Activity, Catalog, ExerciseForm, Journal, SetForm, Week, WeekForm, Workout, WorkoutForm } from './journal';
import { destination, publicScreens, screenTitles, tabs } from './routeLinks';
import { useSession } from './session';
import { Body, Button, color, Copy, Field, Notice, Entry } from './ui';

const liveScreens = {
  1: Home, 2: Memberships, 3: Classes, 4: ClassDetail, 5: Explore, 6: Gym, 8: Journal,
  9: WeekForm, 10: Catalog, 11: Activity, 12: Activity, 13: Profile, 15: Plan,
  19: WorkoutForm, 20: Workout, 21: SetForm, 23: ExerciseForm, 24: WorkoutForm,
  25: Workout, 26: Workout, 27: Week, 28: Activity, 29: Home, 30: Plan, 31: Memberships,
  32: Plan, 33: Plan, 38: Trainer, 52: Activity, 53: Activity, 54: Activity, 55: Activity,
  56: Activity, 57: Activity, 58: Activity, 59: Activity,
};

const required = {
  4: ['gym', 'session'], 38: ['gym'], 6: ['gym'], 10: ['workout'], 20: ['workout'], 21: ['exercise'],
  23: ['workout'], 24: ['workout'], 25: ['workout'], 26: ['workout'], 27: ['week'], 30: ['membership'],
};

const knownControls = new Set([
  '168:7844', '168:7941', '168:7971', '113:3633', '145:7526',
  '145:7528', '145:7644', '145:7648', '145:7839', '145:7841', '145:7766',
]);
const clickable = (node) => {
  const name = node.name || '';
  if (/Navigation|:margin$/i.test(name)) return false;
  return knownControls.has(node.id) || node.action ||
    /(^Button|\/ Button \/|\/ Button |^link$|list row|toggle|^Rezumat$|^Exerciții$|^Activitate$)/i.test(name);
};
const goBack = (name, label) => /Button.*(Back|Înapoi)/i.test(name || '') || ((name || '').includes('Button') && /^(Înapoi|Renunță|Continuă antrenamentul)$/.test(label));
const primary = node => /primary|Button \/ Autentificare/i.test(node.name || '');

const authInputs = {
  '113:3622': { key: 'email', label: 'Email', keyboard: 'email-address' },
  '113:3632': { key: 'password', label: 'Parolă', placeholder: 'Parola ta', secure: true },
  '113:3668': { key: 'name', label: 'Nume complet', capitalization: 'words' },
  '113:3673': { key: 'email', label: 'Email', keyboard: 'email-address' },
  '113:3679': { key: 'password', label: 'Parolă', secure: true },
  '113:3688': { key: 'confirmation', label: 'Confirmă parola', secure: true },
};

function authenticateField(node, preceding, number) {
  if (number !== 44) return authInputs[node.id];
  if (node.name !== 'Input') return undefined;
  return preceding === 'Email'
    ? { key: 'email', label: 'Email', keyboard: 'email-address', placeholder: 'adresa@email.ro' }
    : { key: 'password', label: 'Parolă', secure: true, placeholder: 'Parola ta' };
}

export function LoadingSession() {
  return <View style={styles.loading}><ActivityIndicator color={color.green} size="large" /></View>;
}

export function Gallery({ open, close }) {
  return <DesignScreen number={17}>
    <Body>
      <Copy variant="title">Fitline · Forest Clean</Copy>
      <Button kind="secondary" onPress={close}>Înapoi la aplicație</Button>
      {screenTitles.map((title, index) => <Entry key={index} title={title} detail={`Ecranul ${index + 1}`} onPress={() => open(index + 1)} />)}
    </Body>
  </DesignScreen>;
}

function Auth({ number, go, back, actions, notice, params }) {
  const session = useSession();
  const [values, setValues] = useState({ email: String(params.email || '') });
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const register = number === 18;
  const change = (key, value) => setValues(current => ({ ...current, [key]: value }));

  const submit = async () => {
    if (running.current) return;
    const email = values.email?.trim();
    const password = values.password || '';
    const name = values.name?.trim();
    if (!email || !password || (register && !name)) {
      setMessage('Completează toate câmpurile.');
      return;
    }
    if (register && (password.length < 8 || password !== values.confirmation)) {
      setMessage(password.length < 8 ? 'Parola trebuie să aibă cel puțin 8 caractere.' : 'Parolele nu coincid.');
      return;
    }
    Keyboard.dismiss();
    setMessage('');
    setBusy(true);
    running.current = true;
    try {
      if (register) {
        await request('/register', { method: 'POST', body: { name, email, password } });
        go(17, { email, registered: '1' }, true);
      } else {
        await session.signIn({ email, password });
        go(1, {}, true);
      }
    } catch (error) {
      if (!register && error.status === 401 && number !== 44) go(44, { email }, true);
      else setMessage(error.status === 401 ? 'Emailul sau parola nu sunt corecte.' : error.message);
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  const fields = (node, label, preceding) => {
    const field = authenticateField(node, preceding, number);
    if (!field) return undefined;
    return {
      ...field,
      value: values[field.key] || '',
      change: value => change(field.key, value),
      secure: field.secure && !showPassword,
      submit: field.key === (register ? 'confirmation' : 'password') ? submit : undefined,
      style: field.secure ? { fontSize: 15, letterSpacing: 0 } : undefined,
    };
  };
  const authActions = (node, label, context) => {
    if (primary(node) || label === 'Încearcă din nou' && node.kind === 'view') return { press: submit };
    if (goBack(node.name, label)) return { press: number === 44 ? () => go(17, { email: values.email }, true) : back, label: 'Înapoi' };
    if (node.id === '113:3633' || node.id === '113:3681') {
      return { press: () => setShowPassword(previous => !previous), label: showPassword ? 'Ascunde parola' : 'Afișează parola' };
    }
    if (label === 'Creează cont nou' || (number === 44 && node.id === '134:7355')) {
      return { press: () => go(18), label: 'Creează cont nou' };
    }
    if (label === 'Autentifică-te') return { press: () => go(17, {}, true), label: 'Autentifică-te' };
    return actions(node, label, context);
  };
  return <DesignScreen number={number} actions={authActions} input={fields} busy={busy}
    notice={<Notice message={message || (busy ? 'Se verifică datele…' : '') || notice || (params.registered ? 'Contul a fost creat. Te poți autentifica.' : '')} />} />;
}

function ExploreFilters({ go, back, actions, params, development, notice }) {
  const [city, setCity] = useState(String(params.city || ''));
  return <DesignScreen number={34} actions={actions} notice={<Notice message={notice} />}>
    <Body>
      <Copy variant="title">Filtre explorare</Copy>
      <Field label="Oraș" value={city} change={setCity} placeholder="Toate orașele" />
      <Entry title="Buget" onPress={development} />
      <Entry title="Distanță" onPress={development} />
      <Entry title="Facilități" onPress={development} />
      <Button onPress={() => go(5, city.trim() ? { city: city.trim() } : {}, true)}>Afișează rezultatele</Button>
      <Button kind="secondary" onPress={() => setCity('')}>Resetează filtrele</Button>
      <Button kind="secondary" onPress={back}>Înapoi</Button>
    </Body>
  </DesignScreen>;
}

function hasData(number, params) {
  if (number === 19) return params.week || params.workout;
  if ([15, 32, 33].includes(number)) return params.membership || params.gym && params.plan;
  return (required[number] || []).every(key => params[key]);
}

export function MobileScreen({ number, params, go, back, preview = false }) {
  const session = useSession();
  const [notice, setNotice] = useState('');
  const [values, setValues] = useState({});
  const [working, setWorking] = useState(false);
  const development = () => setNotice('În dezvoltare. Funcționalitatea va fi disponibilă într-o versiune viitoare.');
  const update = (key, value) => setValues(previous => ({ ...previous, [key]: value }));
  const signOut = async () => {
    if (working) return;
    setWorking(true);
    try {
      await session.signOut();
      go(17, {}, true);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setWorking(false);
    }
  };

  const actions = (node, label) => {
    if (!clickable(node) && !(label in tabs && node.name === 'Link')) return undefined;
    if (goBack(node.name, label)) return { press: back, label: label || 'Înapoi' };
    if (node.id === '113:1702') return { press: development, label: 'Notificări' };
    const target = destination(number, label, preview);
    if (target) {
      return { press: () => go(target, {}, label in tabs), label: label || screenTitles[target - 1] };
    }
    return { press: development, label: label || node.name || 'Opțiune' };
  };

  const fields = (node, label, preceding) => {
    if (!/^(Input|Text Input)$/.test(node.name || '')) return undefined;
    const key = preceding || label || node.id;
    const account = number === 45 && session.user;
    const initial = account && /email/i.test(key) ? account.email
      : account && /nume/i.test(key) ? account.name : '';
    return {
      label: key,
      placeholder: /password|parol/i.test(key) ? 'Parola' : /email/i.test(key) ? 'adresa@email.ro' : label,
      value: values[key] ?? (preview ? label : initial || ''),
      change: value => update(key, value),
      secure: /password|parol/i.test(key),
      keyboard: /email/i.test(key) ? 'email-address' : undefined,
    };
  };

  const props = { number, params, go, back, actions, development, signOut };
  const Live = liveScreens[number];
  if (!preview && [17, 18, 44].includes(number)) return <Auth {...props} notice={notice} />;
  if (!preview && number === 34) return <ExploreFilters {...props} notice={notice} />;
  if (!preview && Live && hasData(number, params)) {
    return <View style={styles.screen}>
      <Live {...props} />
      {notice ? <View style={styles.floating}><Notice message={notice} /><Button kind="secondary" onPress={() => setNotice('')}>Închide</Button></View> : null}
    </View>;
  }
  const status = notice || (preview ? '' : 'În dezvoltare · Date demonstrative');
  const patches = !preview && number === 7 ? { '113:2430': 'Cod QR indisponibil', '113:2419': 'Acces la sală' } : undefined;
  return <DesignScreen number={number} actions={actions} input={fields} patches={patches}
    notice={<Notice message={status} />} />;
}

export function sessionDestination(number, user) {
  if (!user && !publicScreens.has(number)) return 17;
  if (user && publicScreens.has(number)) return 1;
  return null;
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', backgroundColor: color.cream },
  screen: { flex: 1 },
  floating: { position: 'absolute', top: 74, alignSelf: 'center', width: '92%', maxWidth: 404, borderRadius: 18,
    backgroundColor: color.cream, paddingVertical: 8, paddingHorizontal: 10, boxShadow: '0 3px 14px #243a2940' },
});
