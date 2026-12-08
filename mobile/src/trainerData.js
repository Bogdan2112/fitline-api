import { classWeek } from './classScheduleData.js';

export function trainerName(session) {
  return session?.trainer?.name || null;
}

export function upcomingTrainerSessions(sessions, trainerId, now) {
  if (!trainerId) return [];
  return [...new Map(sessions.filter(session => !session.cancelled_at && Date.parse(session.starts_at) > now
    && String(session.trainer_id) === String(trainerId)).map(session => [String(session.id), session])).values()]
    .sort((left, right) => Date.parse(left.starts_at) - Date.parse(right.starts_at));
}

export function trainerWeekSchedule(sessions, trainerId, now, today, timezone, requestedDay = null) {
  const monday = classWeek(today).monday;
  const upcoming = upcomingTrainerSessions(sessions, trainerId, now);
  const localDate = session => {
    const fields = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(new Date(session.starts_at)).map(part => [part.type, part.value]));
    return `${fields.year}-${fields.month}-${fields.day}`;
  };
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${monday}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    return { key, day: date.getUTCDate(), label: ['L', 'Ma', 'Mi', 'J', 'V', 'S', 'D'][index],
      sessions: upcoming.filter(session => localDate(session) === key) };
  });
  const selected = days.find(day => day.key === requestedDay && day.sessions.length)?.key
    || days.find(day => day.key === today && day.sessions.length)?.key
    || days.find(day => day.sessions.length)?.key || today;
  return { days, selected, sessions: days.find(day => day.key === selected)?.sessions || [] };
}

export function classBenefits(name) {
  if (/yoga/i.test(name)) return [
    ['🧘', 'Mobilitate mai bună a șoldurilor și coloanei'],
    ['💪', 'Postură și core mai puternic'],
    ['😌', 'Mai puțin stres și tensiune'],
    ['🌿', 'Recuperare după antrenamentele de forță'],
  ];
  if (/pilates/i.test(name)) return [
    ['🧘', 'Postură & Aliniament', 'Corectează poziția spatelui și reduce tensiunea'],
    ['⚡', 'Forță fără impact', 'Tonifiere profundă protejând articulațiile'],
    ['🛡️', 'Suport lombar', 'Întărește musculatura trunchiului și a bazinului'],
  ];
  if (/functional strength/i.test(name)) return [
    [null, 'Forță pentru întregul corp'],
    [null, 'Control și tehnică în mișcările de bază'],
    [null, 'Coordonare și echilibru'],
    [null, 'Rezistență musculară pentru activitățile zilnice'],
  ];
  if (/spinning/i.test(name)) return [
    [null, 'Dezvoltarea rezistenței cardio'],
    [null, 'Efort adaptat prin reglarea rezistenței bicicletei'],
    [null, 'Lucru pentru musculatura picioarelor'],
    [null, 'Motivație prin muzică și ritmul grupului'],
  ];
  if (/hiit/i.test(name)) return [
    [null, 'Condiție fizică prin intervale de efort'],
    [null, 'Combinație de exerciții cardio și de forță'],
    [null, 'Rezistență la efort și coordonare'],
    [null, 'Intensitate ajustată nivelului tău'],
  ];
  if (/posture.*core/i.test(name)) return [
    [null, 'Stabilitate și control al trunchiului'],
    [null, 'Conștientizarea posturii și a respirației'],
    [null, 'Echilibru și coordonare'],
    [null, 'Mișcări controlate, fără grabă'],
  ];
  if (/stretching/i.test(name)) return [
    [null, 'Flexibilitate și mobilitate'],
    [null, 'Relaxare după efort'],
    [null, 'Pauză activă după timpul petrecut la birou'],
    [null, 'Respirație calmă și atenție la corp'],
  ];
  return [];
}
