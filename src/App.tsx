import { useEffect, useRef, useState } from 'react';
import { buildHash } from './app/router';
import { useHashRoute } from './app/useHashRoute';
import { TopBar } from './components/TopBar';
import { Menu } from './components/Menu';
import { DeviceFrame } from './components/DeviceFrame';
import { COPY } from './content/copy.ru';
import { Intro } from './screens/Intro';
import { Day } from './screens/Day';
import { Release } from './screens/Release';
import { Finale } from './screens/Finale';
import { Workflow } from './screens/Workflow';
import { Stack } from './screens/Stack';
import styles from './components/Shell.module.css';

export function App() {
  const { route, params, query, navigate } = useHashRoute();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuJourney, setMenuJourney] = useState('#/');
  const menuButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const journey = useRef('#/');
  useEffect(() => {
    if (route !== 'workflow' && route !== 'stack')
      journey.current = buildHash(route, { day: params.day }, query);
    main.current
      ?.querySelector<HTMLHeadingElement>('h1')
      ?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [route, params.day, query]);

  let screen;
  switch (route) {
    case 'day':
      screen = <Day day={params.day ?? 1} navigate={navigate} />;
      break;
    case 'release':
      screen = <Release navigate={navigate} />;
      break;
    case 'finale':
      screen = <Finale />;
      break;
    case 'workflow':
      screen = <Workflow />;
      break;
    case 'stack':
      screen = <Stack />;
      break;
    default:
      screen = <Intro navigate={navigate} />;
  }

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        {COPY.skipToMain}
      </a>
      <div className={styles.shell}>
        <TopBar
          day={route === 'day' ? params.day : undefined}
          menuOpen={menuOpen}
          onMenu={() => {
            setMenuJourney(journey.current);
            setMenuOpen(true);
          }}
          menuButtonRef={menuButton}
        />
        <div className={styles.layout}>
          <main id="main" tabIndex={-1} ref={main} className={styles.main}>
            {screen}
          </main>
          <aside className={styles.preview} aria-label={COPY.preview}>
            <div className={styles.previewInner}>
              <p className={styles.previewLabel}>{COPY.preview}</p>
              <DeviceFrame />
            </div>
          </aside>
        </div>
      </div>
      {menuOpen && (
        <Menu
          query={query}
          journeyHash={menuJourney}
          onClose={() => setMenuOpen(false)}
          returnFocusRef={menuButton}
        />
      )}
    </>
  );
}
