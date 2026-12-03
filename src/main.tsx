import { lazy, StrictMode, Suspense, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/fonts';
import './styles/tokens.css';
import './styles/global.css';

// Vite removes the dev entry, its chunks, and its route from the production build.
const Root = import.meta.env.DEV ? (await import('./dev/DevApp')).DevApp : App;

// P7.3 prototype (isolated branch only): #/p73 renders the prototype instead
// of the journey, in development and production builds alike.
const Prototype = lazy(() => import('./p73/Prototype'));
const isPrototype = () => /^#\/p73(?:\/|$|\?)/.test(window.location.hash);
function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}

function Entry() {
  const prototype = useSyncExternalStore(subscribe, isPrototype);
  return prototype ? (
    <Suspense fallback={null}>
      <Prototype />
    </Suspense>
  ) : (
    <Root />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Entry />
  </StrictMode>,
);
