import { useEffect } from 'react';
import type { Route } from '../app/router';

export function Release({ navigate }: { navigate: (route: Route) => void }) {
  useEffect(() => {
    navigate('finale');
  }, [navigate]);
  return null;
}
