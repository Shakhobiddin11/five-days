import { useCallback, useSyncExternalStore } from 'react';
import { buildHash, parseHash, type Route, type RouteParams } from './router';

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};
const getHash = () => window.location.hash;

export function useHashRoute() {
  const hash = useSyncExternalStore(subscribe, getHash, () => '#/');
  const navigate = useCallback(
    (route: Route, params?: RouteParams, options?: { replace?: boolean }) => {
      const next = buildHash(
        route,
        params,
        parseHash(window.location.hash).query,
      );
      if (options?.replace) {
        window.location.replace(next);
      } else {
        window.location.hash = next;
      }
    },
    [],
  );
  return { ...parseHash(hash), navigate };
}
