import { useEffect } from 'react';
import type { Route, RouteParams } from '../app/router';

export function Release({
  navigate,
}: {
  navigate: (
    route: Route,
    params?: RouteParams,
    options?: { replace?: boolean },
  ) => void;
}) {
  useEffect(() => {
    navigate('finale', undefined, { replace: true });
  }, [navigate]);
  return null;
}
