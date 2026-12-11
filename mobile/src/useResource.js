import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { allPages, data } from './api';
import { isBookingResource, isMembershipResource, useSession } from './session';

const cacheLifetime = 30_000;
const maxCachedResources = 80;

function loadResource(cache, key, load, api) {
  const cached = cache.get(key);
  if (cached?.pending || (cached && cached.expiresAt > Date.now())) return cached;

  const controller = new AbortController();
  const entry = { value: cached?.value ?? null, expiresAt: 0, controller, pending: null };
  entry.pending = Promise.resolve().then(() => load(api, controller.signal)).then(value => {
    entry.value = value;
    entry.expiresAt = Date.now() + cacheLifetime;
    return value;
  }).finally(() => {
    entry.pending = null;
  });
  cache.set(key, entry);
  if (cache.size > maxCachedResources) {
    for (const [oldKey, oldEntry] of cache) {
      if (oldKey === key || oldEntry.pending) continue;
      cache.delete(oldKey);
      if (cache.size <= maxCachedResources) break;
    }
  }
  return entry;
}

export function useResource(key, load) {
  const { api, resourceCache, journalRevision, bookingRevision, membershipRevision } = useSession();
  const revision = isMembershipResource(key) ? membershipRevision : isBookingResource(key) ? bookingRevision : key && key.startsWith('journal:') ? journalRevision : 0;
  const [state, setState] = useState(() => ({
    key, value: resourceCache.get(key)?.value ?? null, error: null, revision, refresh: 0,
  }));
  const [refresh, setRefresh] = useState(0);
  const reload = useCallback(() => {
    if (!key) return;
    resourceCache.get(key)?.controller.abort();
    resourceCache.delete(key);
    setRefresh(value => value + 1);
  }, [key, resourceCache]);

  useFocusEffect(useCallback(() => {
    if (!key) return;
    const entry = loadResource(resourceCache, key, load, api);
    let focused = true;
    const succeed = value => {
      if (focused && !entry.controller.signal.aborted) setState({ key, value, error: null, revision, refresh });
    };
    const fail = error => {
      if (focused && !entry.controller.signal.aborted) {
        setState({ key, value: entry.value, error: error.message, revision, refresh });
      }
    };
    void (entry.pending ?? Promise.resolve(entry.value)).then(succeed, fail);
    return () => { focused = false; };
  }, [api, key, load, resourceCache, refresh, revision]));

  const currentKey = Boolean(key) && state.key === key;
  const loading = Boolean(key) && (!currentKey || state.revision !== revision || state.refresh !== refresh ||
    (state.value === null && state.error === null));

  return {
    value: currentKey ? state.value : null,
    error: !loading && currentKey ? state.error : null,
    loading,
    reload,
  };
}

export function useJsonResource(path, paginated = false) {
  const load = useCallback((api, signal) => paginated
    ? allPages(api, path, signal)
    : api(path, { signal }).then(data), [path, paginated]);
  return useResource(path, load);
}

export function useBookings(enabled = true) {
  const resource = useJsonResource(enabled ? '/v1/bookings?per_page=100' : null, true);
  return {
    ...resource,
    hasSession: id => resource.value?.some(booking => booking.training_session_id === id) ?? false,
  };
}
