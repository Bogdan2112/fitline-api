import { useCallback, useState } from 'react';
import { useResource } from './useResource';
import { isMembershipResource, useSession } from './session';

export function usePagedResource(path, prefix, { append = true } = {}) {
  const { resourceCache, journalRevision, membershipRevision } = useSession();
  const revision = isMembershipResource(prefix) ? membershipRevision : prefix.startsWith('journal:') ? journalRevision : 0;
  const [paging, setPaging] = useState({ path, revision, page: 1, previous: [] });
  const current = paging.path === path && paging.revision === revision ? paging : { path, revision, page: 1, previous: [] };
  const url = `${path}${path.includes('?') ? '&' : '?'}page=${current.page}`;
  const load = useCallback((api, signal) => api(url, { signal }), [url]);
  const resource = useResource(`${prefix}:${url}`, load);
  const meta = resource.value?.meta || current.meta;
  const items = append ? [...new Map([...current.previous, ...(resource.value?.data || [])].map(item => [item.id, item])).values()] : resource.value?.data || [];
  const firstItems = current.page === 1 ? items : current.firstItems || [];
  const lastPage = meta?.last_page || 1;
  const hasMore = (meta?.current_page || current.page) < (meta?.last_page || current.page);
  const loadMore = () => {
    if (resource.loading || !hasMore) return;
    setPaging({ path, revision, page: current.page + 1, previous: append ? items : [], firstItems, meta });
  };
  const goToPage = page => {
    if (resource.loading || page === current.page || !Number.isInteger(page) || page < 1 || page > lastPage) return;
    setPaging({ path, revision, page, previous: [], firstItems, meta });
  };
  const reload = () => {
    for (const [key, entry] of resourceCache) {
      if (!key.startsWith(`${prefix}:`)) continue;
      entry.controller.abort();
      resourceCache.delete(key);
    }
    setPaging({ path, revision, page: 1, previous: [] });
    resource.reload();
  };
  return { ...resource, items, firstItems, page: current.page, lastPage, goToPage, hasMore, loadMore, reload, retry: resource.reload, total: meta?.total ?? items.length };
}
