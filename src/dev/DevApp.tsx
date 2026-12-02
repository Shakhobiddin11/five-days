import { lazy, Suspense, useSyncExternalStore } from 'react';
import { App } from '../App';

const Playground = lazy(() => import('./PreviewPlayground'));
function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}
const isPreviewRoute = () =>
  window.location.hash.split('?', 1)[0] === '#/dev/preview';

export function DevApp() {
  const playground = useSyncExternalStore(subscribe, isPreviewRoute);
  return playground ? (
    <Suspense fallback={null}>
      <Playground />
    </Suspense>
  ) : (
    <App />
  );
}
