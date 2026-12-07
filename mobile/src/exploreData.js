export const categoryLabels = { full_access: 'Full Access', part_time: 'Part Time', student: 'Student', weekend: 'Weekend' };
export const accessLabels = { morning: 'Dimineața', daytime: 'Ziua', evening: 'Seara', nonstop: 'Non-stop' };
export const sortLabels = { price_asc: 'Preț crescător', price_desc: 'Preț descrescător', name: 'Nume A–Z' };
export function exploreQuery(filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value == null || value === '' || value === false || (Array.isArray(value) && !value.length)) continue;
    if (Array.isArray(value)) value.forEach(item => params.append(`${key}[]`, String(item)));
    else params.set(key, value === true ? '1' : String(value));
  }
  return params.toString();
}
export const money = (value, currency = 'MDL') => currency === 'MDL'
  ? `${new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 }).format(value)} lei`
  : new Intl.NumberFormat('ro-RO', { style: 'currency', currency }).format(value);
export function activeChips(filters, options) {
  const chips = [];
  for (const key of ['categories', 'areas', 'facilities', 'gym_ids', 'access']) {
    for (const value of filters[key] || []) {
      const label = key === 'categories' ? categoryLabels[value] : key === 'access' ? accessLabels[value] : key === 'gym_ids'
        ? options?.gyms?.find(gym => gym.id === value)?.name || 'Sală selectată' : value;
      chips.push({ key, value, label });
    }
  }
  if (filters.duration_days) chips.push({ key: 'duration_days', label: `${filters.duration_days} zile` });
  if (filters.min_price != null || filters.max_price != null) chips.push({ key: 'price', label: `${filters.min_price ?? 0}–${filters.max_price ?? '∞'} lei / 30 zile` });
  if (filters.group_classes) chips.push({ key: 'group_classes', label: 'Clase de grup' });
  return chips;
}
export function withoutChip(filters, chip) {
  const next = { ...filters };
  if (chip.key === 'price') { delete next.min_price; delete next.max_price; }
  else if (Array.isArray(next[chip.key])) next[chip.key] = next[chip.key].filter(item => item !== chip.value);
  else delete next[chip.key];
  return next;
}
export function accessDescription(plan) {
  const days = plan.allowed_days || [];
  const labels = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const dayText = days.length === 7 ? 'toate zilele' : days.map(day => labels[day - 1]).join(', ');
  return plan.access_ends_at ? `Până la ${plan.access_ends_at} · ${dayText}` : `În programul sălii · ${dayText}`;
}
