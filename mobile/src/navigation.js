import { tabs } from './routeLinks.js';

const mainTabs = new Set(Object.values(tabs));
const navigationDrawers = new Set([9, 21, 22, 23, 34, 37]);

export function getScreenNavigation(number, design) {
  if (!design || navigationDrawers.has(number)) return null;
  const findNavigation = node => {
    if (typeof node === 'string') return null;
    if (/^(Navigation|Lovable \/ Navigation)(\s|$)/.test(node.name || '')) return node;
    for (const child of node.children || []) {
      const navigation = findNavigation(child);
      if (navigation) return navigation;
    }
    return null;
  };
  const navigation = findNavigation(design);
  if (!navigation) return null;
  if (isMainTab(number)) return number;
  const selected = navigation.children?.find(tab => ['#14532d', '#e3eee6'].includes(tab.style?.backgroundColor));
  const textOf = node => typeof node === 'string' ? node : (node?.children || []).map(textOf).join(' ').trim();
  return tabs[textOf(selected)] ?? tabs.Acasă;
}

export function isMainTab(number) {
  return mainTabs.has(number);
}

export function navigateToScreen(router, current, next, params = {}, replace = false) {
  if (isMainTab(next) && current === next && Object.keys(params).length === 0) return;
  const target = { pathname: '/screen/[number]', params: { ...params, number: String(next) } };
  if (replace && (isMainTab(next) || next === 17)) router.dismissTo(target);
  else if (replace) router.replace(target);
  else router.push(target);
}

export function handleMainTabBack(router, number) {
  if (!isMainTab(number) || number === tabs.Acasă) return false;
  navigateToScreen(router, number, tabs.Acasă, {}, true);
  return true;
}
