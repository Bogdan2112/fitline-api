const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function filterGymPlans(plans, query, duration) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return plans.filter(plan => (!duration || Number(plan.duration_days) === Number(duration))
    && terms.every(term => normalize(`${plan.name} ${plan.description || ''}`).includes(term)));
}
