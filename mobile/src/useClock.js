import { useEffect, useState } from 'react';

export function useClock(deadlines) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const next = deadlines?.reduce((nearest, deadline) => deadline > now ? Math.min(nearest, deadline) : nearest, Infinity) ?? Infinity;
    const delay = Math.min(60_000, Math.max(0, next - Date.now()));
    const timer = setTimeout(() => setNow(Date.now()), delay);
    return () => clearTimeout(timer);
  }, [deadlines, now]);
  return now;
}
