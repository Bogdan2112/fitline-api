const sessionKey = 'fitline.session';

export const webSessionStore = {
  read: async () => typeof window === 'undefined' ? null : window.localStorage.getItem(sessionKey),
  save: async token => window.localStorage.setItem(sessionKey, token),
  clear: async () => window.localStorage.removeItem(sessionKey),
};
