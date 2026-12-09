import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { getScreenNavigation, handleMainTabBack, navigateToScreen } from './navigation.js';

const require = createRequire(import.meta.url);

test('main and nested pages share the correct navigation tab', () => {
  for (const [number, tab] of [[1, 1], [3, 3], [8, 8], [13, 13], [55, 55], [5, 1], [14, 3], [26, 8], [27, 8], [31, 1], [38, 3], [52, 55]]) {
    assert.equal(getScreenNavigation(number, require(`./design/screen-${number}.json`)), tab);
  }
});

test('class details, gym details and forms keep their full-screen layout without a navigation bar', () => {
  for (const number of [4, 6, 9, 20, 21, 23, 34, 37]) {
    assert.equal(getScreenNavigation(number, require(`./design/screen-${number}.json`)), null);
  }
  assert.equal(getScreenNavigation(99, undefined), null);
});

function navigationRecorder() {
  const calls = [];
  return {
    calls,
    router: Object.fromEntries(['push', 'replace', 'dismissTo'].map(method => [method, target => calls.push({ method, target })])),
  };
}

test('Android back from every secondary main tab returns home and consumes the event', () => {
  for (const number of [3, 8, 55, 13]) {
    const { router, calls } = navigationRecorder();

    const handled = handleMainTabBack(router, number);

    assert.equal(handled, true);
    assert.deepEqual(calls, [{ method: 'dismissTo', target: { pathname: '/screen/[number]', params: { number: '1' } } }]);
  }
});

test('Android back from home and detail pages falls through to normal navigation', () => {
  for (const number of [1, 4, 7, 17, 20, 26, 27, 31, 52]) {
    const { router, calls } = navigationRecorder();

    assert.equal(handleMainTabBack(router, number), false);
    assert.deepEqual(calls, []);
  }
});

test('pressing the selected main tab does not recreate the page', () => {
  const { router, calls } = navigationRecorder();

  navigateToScreen(router, 8, 8, {}, true);

  assert.deepEqual(calls, []);
});

test('switching main tabs uses the existing dismissal behavior instead of adding history', () => {
  const { router, calls } = navigationRecorder();

  navigateToScreen(router, 8, 55, {}, true);

  assert.deepEqual(calls, [{ method: 'dismissTo', target: { pathname: '/screen/[number]', params: { number: '55' } } }]);
});

test('opening workout details pushes the route and preserves its parameters', () => {
  const { router, calls } = navigationRecorder();

  navigateToScreen(router, 8, 26, { workout: 252 });

  assert.deepEqual(calls, [{ method: 'push', target: { pathname: '/screen/[number]', params: { workout: 252, number: '26' } } }]);
});

test('replacing a detail page and signing out keep their distinct navigation behavior', () => {
  const { router, calls } = navigationRecorder();

  navigateToScreen(router, 20, 26, { workout: 252 }, true);
  navigateToScreen(router, 13, 17, {}, true);

  assert.deepEqual(calls, [
    { method: 'replace', target: { pathname: '/screen/[number]', params: { workout: 252, number: '26' } } },
    { method: 'dismissTo', target: { pathname: '/screen/[number]', params: { number: '17' } } },
  ]);
});
