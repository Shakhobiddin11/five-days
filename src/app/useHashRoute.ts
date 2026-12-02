import { useCallback, useSyncExternalStore } from 'react';
import {
  buildHash,
  parseHash,
  runHashChange,
  type Route,
  type RouteParams,
} from './router';

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  window.addEventListener('popstate', notify);
  window.addEventListener(runHashChange, notify);
  return () => {
    window.removeEventListener('hashchange', notify);
    window.removeEventListener('popstate', notify);
    window.removeEventListener(runHashChange, notify);
  };
};
const getHash = () => window.location.hash;

export function useHashRoute() {
  const hash = useSyncExternalStore(subscribe, getHash, () => '#/');
  const navigate = useCallback(
    (
      route: Route,
      params?: RouteParams,
      options?: { replace?: boolean; query?: string },
    ) => {
      const next = buildHash(
        route,
        params,
        options?.query ?? parseHash(window.location.hash).query,
      );
      if (options?.replace) {
        window.location.replace(next);
      } else {
        window.location.hash = next;
      }
    },
    [],
  );
  return { ...parseHash(hash), hash, navigate };
}
