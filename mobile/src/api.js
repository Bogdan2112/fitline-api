import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { webSessionStore } from './webSessionStore';

const sessionKey = 'fitline.session';
const localHost = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
export const apiBase = (process.env.EXPO_PUBLIC_API_URL || `http://${localHost}:8000/api`).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function request(path, { token, method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(apiBase + path, {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('Nu putem contacta serverul Fitline. Verifică conexiunea și adresa API.');
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const first = Object.values(payload?.errors || {}).flat()[0];
    throw new ApiError(first || payload?.message || `Cererea a eșuat (${response.status}).`, response.status);
  }
  return payload;
}

export function data(payload) {
  return payload?.data ?? payload;
}

export function list(payload) {
  const items = data(payload);
  return Array.isArray(items) ? items : [];
}

export async function allPages(get, path, signal) {
  const separator = path.includes('?') ? '&' : '?';
  const records = [];
  let page = 1;
  let lastPage;
  do {
    const payload = await get(`${path}${separator}page=${page}`, { signal });
    records.push(...list(payload));
    lastPage = payload?.meta?.last_page ?? page;
    page += 1;
  } while (page <= lastPage);
  return records;
}

export const sessionStore = {
  read: () => Platform.OS === 'web' ? webSessionStore.read() : SecureStore.getItemAsync(sessionKey),
  save: (token) => Platform.OS === 'web' ? webSessionStore.save(token) : SecureStore.setItemAsync(sessionKey, token),
  clear: () => Platform.OS === 'web' ? webSessionStore.clear() : SecureStore.deleteItemAsync(sessionKey),
};

export function photoUrl(url) {
  if (!url) return undefined;
  const api = new URL(apiBase);
  const image = new URL(url, api.origin);
  if (['localhost', '127.0.0.1'].includes(image.hostname) && image.pathname.startsWith('/storage/')) {
    return new URL(image.pathname + image.search, api.origin).href;
  }
  return image.href;
}
