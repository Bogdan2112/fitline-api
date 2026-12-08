export const tabs = { Acasă: 1, Clase: 3, Jurnal: 8, Progres: 55, Profil: 13 };
export const publicScreens = new Set([17, 18, 40, 41, 42, 43, 44]);

const named = {
  'Ai uitat parola?': 40,
  'Înapoi la autentificare': 17,
  'Mergi la autentificare': 17,
  'Creează cont nou': 18,
  'Autentifică-te': 17,
  'Vezi rezervările mele': 14,
  'Vezi calendarul': 53,
  'Schimbă parola': 47,
  'Șterge contul': 51,
  'Păstrează contul': 46,
  'Păstrează rezervarea': 14,
  'Înapoi la program': 3,
  'Vezi programul claselor': 3,
  'Vezi orarul ›': 3,
  'Orar clase': 3,
  'Clase de grup': 3,
  'Vezi oferte': 5,
  'Toate sălile Fitline': 5,
  'Explorează sălile': 5,
  'Vezi sălile': 5,
  'Rezumat': 55,
  'Exerciții': 56,
  'Evoluția exercițiilor': 56,
  'Activitate': 53,
  'Activitatea pe zile': 53,
  'Volum': 55,
  'Timp': 57,
  'Ai nevoie de ajutor?': 49,
  'Începe primul antrenament': 8,
};

export const previewLinks = {
  1: { 'Cod QR Acces Sală': 7 },
  2: { 'Detalii sală': 6 },
  3: { 'Rezervă': 4 },
  4: { 'Confirmă rezervarea': 36, 'Elena M.': 38 },
  5: { 'Vezi sala': 6 },
  6: { 'Alege abonament': 32 },
  8: { 'Începe antrenamentul': 19, 'Săptămâna curentă': 27, 'Săptămână nouă': 9 },
  9: { 'Creează săptămâna': 8 },
  10: { 'Creează exercițiu personalizat': 23 },
  13: { 'Toate abonamentele mele': 2 },
  14: { 'Anulează rezervarea': 37, 'Detalii clasă': 4 },
  15: { 'Plătește': 16 },
  17: { 'Autentificare': 1 },
  18: { 'Creează contul': 1 },
  19: { 'Adaugă exercițiu': 10, 'Pornește antrenamentul': 20 },
  20: { 'Organizează': 22, 'Adaugă exercițiu': 10, 'Adaugă set': 21, 'Finalizează': 24 },
  23: { 'Salvează exercițiul': 20 },
  24: { 'Salvează antrenamentul': 25 },
  25: { 'Vezi detaliile': 26 },
  27: { 'Upper body A': 26 },
  32: { 'Alege perioada și continuă': 15, 'Vezi sala': 6 },
  33: { 'Alege perioada și continuă': 15, 'Compară cu Full Access': 32 },
  34: { 'Afișează': 5 },
  39: { 'Încearcă din nou': 15 },
  40: { 'Trimite linkul de resetare': 41 },
  41: { 'Retrimite emailul': 41 },
  42: { 'Salvează parola nouă': 43 },
  44: { 'Încearcă din nou': 17 },
  56: { 'Împins la bancă': 52, 'Ramat la cablu': 58, 'Genuflexiuni': 59 },
};

export function destination(screen, label, preview) {
  if (label in tabs) return tabs[label];
  if (screen === 1 && label === 'Schimbă') return 31;
  if (preview) {
    const link = Object.entries(previewLinks[screen] || {}).find(([name]) => label.startsWith(name));
    if (link) return link[1];
  }
  const key = Object.keys(named).find(name => label === name || label.startsWith(name + ' '));
  return key ? named[key] : undefined;
}

export const screenTitles = [
  'Acasă', 'Abonamentele mele', 'Program clase', 'Detalii clasă și rezervare', 'Explorează',
  'Detalii sală', 'Cod QR Acces Sală', 'Jurnal antrenamente', 'Săptămână nouă', 'Catalog exerciții',
  'Progres · Volum', 'Progres · Timp', 'Profil', 'Rezervările mele', 'Finalizare comandă', 'Confirmare plată',
  'Autentificare', 'Creează cont', 'Antrenament nou', 'Antrenament activ', 'Înregistrează setul',
  'Organizează exercițiile', 'Exercițiu personalizat', 'Finalizează antrenamentul', 'Antrenament salvat',
  'Detalii antrenament', 'Antrenamentele săptămânii', 'Istoric activitate', 'Acasă · fără abonament',
  'Abonament expirat', 'Schimbă sala activă', 'Detalii abonament', 'Detalii Part Time',
  'Filtre explorare', 'Căutare fără rezultate', 'Rezervare confirmată', 'Anulare rezervare',
  'Detalii antrenor', 'Plată nereușită', 'Recuperare parolă', 'Verifică emailul', 'Resetare parolă',
  'Parolă actualizată', 'Autentificare · eroare', 'Editează profilul', 'Securitate și cont',
  'Schimbă parola', 'Preferințe', 'Ajutor și suport', 'Istoric plăți', 'Ștergerea contului',
  'Evoluția unui exercițiu', 'Calendar activitate', 'Progres · fără date', 'Progres · Rezumat',
  'Progres · Exerciții', 'Progres · Timp', 'Evoluție Ramat la cablu', 'Evoluție Genuflexiuni',
];
