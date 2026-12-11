export const testCards = [
  { id: 'test_approved', number: '4242424242424242', label: 'Card acceptat', ending: '4242' },
  { id: 'test_declined', number: '4000000000000002', label: 'Card refuzat', ending: '0002' },
];

export function validateTestPayment({ number, expiry, cvv }, now = new Date()) {
  const card = testCards.find(item => item.number === number.replace(/\s/g, ''));
  if (!card) return { error: 'Folosește unul dintre cele două carduri fictive de mai sus. Nu introduce un card real.' };
  const expiration = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry.trim());
  if (!expiration) return { error: 'Introdu expirarea în format LL/AA, de exemplu 12/30.' };
  const expirationMonth = (2000 + Number(expiration[2])) * 12 + Number(expiration[1]);
  const currentMonth = now.getFullYear() * 12 + now.getMonth() + 1;
  if (expirationMonth < currentMonth) return { error: 'Data de expirare este în trecut. Folosește 12/30 pentru test.' };
  if (cvv !== '123') return { error: 'CVV-ul fictiv pentru test este 123.' };
  return { body: { test_card: card.id }, error: null };
}
