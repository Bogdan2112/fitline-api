import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { request, sessionStore } from './api';

const SessionContext = createContext(null);

export function isBookingResource(key) {
  return /^\/v1\/(?:bookings(?:\?|$)|gyms\/\d+\/(?:trainers\/\d+\/)?training-sessions(?:[/?]|$))/.test(key);
}

export function isMembershipResource(key) {
  return key === 'my-memberships' || /^(?:plan-|\/v1\/memberships(?:[/?]|$)|\/v1\/membership-orders(?:[/?]|$)|membership-orders:)/.test(key);
}

export function SessionProvider({ children }) {
  const token = useRef(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startupError, setStartupError] = useState(null);
  const [activeGym, setActiveGym] = useState(null);
  const [journalRevision, setJournalRevision] = useState(0);
  const [bookingRevision, setBookingRevision] = useState(0);
  const [membershipRevision, setMembershipRevision] = useState(0);
  const [resourceCache] = useState(() => new Map());

  const clear = useCallback(async () => {
    token.current = null;
    for (const entry of resourceCache.values()) entry.controller.abort();
    resourceCache.clear();
    setUser(null);
    setActiveGym(null);
    await sessionStore.clear();
  }, [resourceCache]);

  const readSession = useCallback(async () => {
    try {
      const stored = await sessionStore.read();
      if (stored) {
        const account = await request('/user', { token: stored });
        token.current = stored;
        setUser(account);
      }
    } catch (error) {
      if (error.status === 401) await clear();
      else setStartupError(error.message);
    } finally {
      setLoading(false);
    }
  }, [clear]);

  useEffect(() => { void Promise.resolve().then(readSession); }, [readSession]);

  const restore = () => {
    setLoading(true);
    setStartupError(null);
    return readSession();
  };

  const signIn = async (credentials) => {
    const result = await request('/login', { method: 'POST', body: credentials });
    const account = await request('/user', { token: result.token });
    await sessionStore.save(result.token);
    token.current = result.token;
    setUser(account);
  };

  const api = useCallback(async (path, options) => {
    const current = token.current;
    try {
      return await request(path, { ...options, token: current });
    } catch (error) {
      if (current && token.current === current && error.status === 401) await clear();
      throw error;
    }
  }, [clear]);

  const signOut = async () => {
    try {
      await api('/v1/logout', { method: 'POST' });
    } catch (error) {
      if (error.status !== 401) throw error;
    }
    await clear();
  };

  const invalidateJournal = () => {
    for (const [key, entry] of resourceCache) {
      if (!key.startsWith('journal:')) continue;
      entry.controller.abort();
      resourceCache.delete(key);
    }
    setJournalRevision(value => value + 1);
  };

  const invalidateBookings = () => {
    for (const [key, entry] of resourceCache) {
      if (!isBookingResource(key)) continue;
      entry.controller.abort();
      resourceCache.delete(key);
    }
    setBookingRevision(value => value + 1);
  };

  const invalidateMemberships = () => {
    for (const [key, entry] of resourceCache) {
      if (!isMembershipResource(key)) continue;
      entry.controller.abort();
      resourceCache.delete(key);
    }
    setMembershipRevision(value => value + 1);
  };

  return <SessionContext.Provider value={{
    user, loading, startupError, restore, clear, signIn, signOut, api,
    activeGym, setActiveGym, resourceCache, journalRevision, invalidateJournal,
    bookingRevision, invalidateBookings,
    membershipRevision, invalidateMemberships,
  }}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);
