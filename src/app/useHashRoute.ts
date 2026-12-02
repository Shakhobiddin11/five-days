import { useCallback, useSyncExternalStore } from 'react';
import { buildHash, parseHash, type Route, type RouteParams } from './router';

const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};
const getHash = () => window.location.hash;

export function useHashRoute() {
  const hash = useSyncExternalStore(subscribe, getHash, () => '#/');
  const navigate = useCallback((route: Route, params?: RouteParams) => {
    window.location.hash = buildHash(
      route,
      params,
      parseHash(window.location.hash).query,
    );
  }, []);
  return { ...parseHash(hash), navigate };
}
