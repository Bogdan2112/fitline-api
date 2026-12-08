import assert from 'node:assert/strict';
import test from 'node:test';
import { webSessionStore } from './webSessionStore.js';

test('web session survives reloading the module and is removed on logout', async context => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const values = new Map();
  Object.defineProperty(globalThis, 'window', { configurable: true, value: {
    localStorage: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: key => values.delete(key),
    },
  } });
  context.after(() => {
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow);
    else delete globalThis.window;
  });

  await webSessionStore.save('test-session');
  const { webSessionStore: restored } = await import('./webSessionStore.js?reload');

  assert.equal(await restored.read(), 'test-session');

  await restored.clear();

  assert.equal(await webSessionStore.read(), null);
});

test('web session can render without browser storage during server rendering', async () => {
  assert.equal(await webSessionStore.read(), null);
});
