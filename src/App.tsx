import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  hashForJourneyStep,
  resolveJourney,
  restoreJourneyRun,
  routeForStep,
} from './app/journeyRoute';
import { buildHash } from './app/router';
import { RunProvider, useRun } from './app/RunProvider';
import { withoutRunQuery } from './app/runUrl';
import { useHashRoute } from './app/useHashRoute';
import { TopBar } from './components/TopBar';
import { Menu } from './components/Menu';
import { COPY } from './content/copy.ru';
import { evidenceSourceUrl } from './content/evidence';
import { LINKS } from './content/links';
import { BUDGET_HOURS } from './content/scenario.ru';
import { createRun, MY_WEEK } from './engine/presets';
import { hoursLeft, hoursUsed, previewState } from './engine/selectors';
import type { PreviewState } from './engine/types';
import { JourneyPreview } from './journey/JourneyPreview';
import { getDefaultPreviewDevice } from './preview/DeviceFrame';
import { PREVIEW_COPY } from './preview/previewCopy.ru';
import { Intro } from './screens/Intro';
import { Day } from './screens/Day';
import { Release } from './screens/Release';
import { Finale } from './screens/Finale';
import { Workflow } from './screens/Workflow';
import { Stack } from './screens/Stack';
import styles from './components/Shell.module.css';

export function App() {
  return (
    <RunProvider
      hashForStep={hashForJourneyStep}
      restoreRun={restoreJourneyRun}
    >
      <Journey />
    </RunProvider>
  );
}

function Journey() {
  const { hash, navigate } = useHashRoute();
  const { location, redirect } = useMemo(() => resolveJourney(hash), [hash]);
  const { route, params, query } = location;
  const { state, invalid, dispatch } = useRun();
  const [device, setDevice] = useState<PreviewState['device']>(() =>
    getDefaultPreviewDevice(window.innerWidth),
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuJourney, setMenuJourney] = useState('#/');
  const [releaseOrigin, setReleaseOrigin] = useState<DOMRect | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const journey = useRef<string>(null);

  useEffect(() => {
    const clearOrigin = () => setReleaseOrigin(null);
    window.addEventListener('hashchange', clearOrigin);
    return () => window.removeEventListener('hashchange', clearOrigin);
  }, []);

  function captureReleaseOrigin() {
    const layout = main.current?.parentElement;
    const source =
      layout?.querySelector('[data-preview-frame]') ??
      layout?.querySelector('[data-release-origin]');
    setReleaseOrigin(source?.getBoundingClientRect() ?? null);
  }

  useEffect(() => {
    if (redirect) navigate(redirect.route, redirect.params, { replace: true });
  }, [navigate, redirect]);

  useEffect(() => {
    if (route !== 'workflow' && route !== 'stack')
      journey.current = buildHash(route, { day: params.day }, query);
  }, [route, params.day, query]);

  useEffect(() => {
    main.current
      ?.querySelector<HTMLHeadingElement>('h1')
      ?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [route, params.day]);

  const day = route === 'day' ? params.day : undefined;
  const fullWidth = route === 'release' || route === 'finale';
  const progress = day ? Math.min(1, hoursUsed(state) / BUDGET_HOURS) : 0;
  const preview = previewState(route === 'intro' ? createRun() : state, device);
  const deviceControls = day === 4 && (
    <div
      className={styles.mobileDevices}
      role="group"
      aria-label={PREVIEW_COPY.deviceGroup}
    >
      {(['phone', 'desktop'] as const).map((option) => (
        <button
          key={option}
          type="button"
          className={`button ${device !== option ? 'button-secondary' : ''}`}
          aria-pressed={device === option}
          onClick={() => setDevice(option)}
        >
          {PREVIEW_COPY.device[option]}
        </button>
      ))}
    </div>
  );

  let screen;
  switch (route) {
    case 'day':
      screen = (
        <Day
          key={day}
          day={day ?? 1}
          state={state}
          dispatch={dispatch}
          deviceControls={deviceControls}
          onRelease={() => {
            captureReleaseOrigin();
            dispatch({ type: 'RELEASE' });
          }}
        />
      );
      break;
    case 'release':
      screen = (
        <Release state={preview} origin={releaseOrigin} navigate={navigate} />
      );
      break;
    case 'finale':
      screen = (
        <Finale
          state={state}
          query={query}
          device={device}
          onDeviceChange={setDevice}
          onRestart={() =>
            navigate('intro', undefined, { query: withoutRunQuery(query) })
          }
          onRevisit={() => dispatch({ type: 'GO_TO_STEP', step: 'day5' })}
        />
      );
      break;
    case 'workflow':
      screen = <Workflow />;
      break;
    case 'stack':
      screen = <Stack />;
      break;
    default:
      screen = (
        <Intro
          onStart={() =>
            dispatch({
              type: 'LOAD_RUN',
              state: { ...createRun(), step: 'day1', furthest: 'day1' },
            })
          }
          onWatch={() => {
            captureReleaseOrigin();
            dispatch({ type: 'LOAD_RUN', state: MY_WEEK });
          }}
        />
      );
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
      <div
        className={styles.tint}
        style={{ '--progress': progress } as CSSProperties}
      >
        <div className={styles.shell}>
          <TopBar
            day={day}
            hours={
              day ? { left: hoursLeft(state), budget: BUDGET_HOURS } : undefined
            }
            menuOpen={menuOpen}
            onMenu={() => {
              const current = routeForStep(state.step);
              setMenuJourney(
                journey.current ??
                  buildHash(current.route, current.params, query),
              );
              setMenuOpen(true);
            }}
            menuButtonRef={menuButton}
          />
          <div
            className={`${styles.layout} ${fullWidth ? styles.layoutFull : ''}`}
          >
            <main id="main" tabIndex={-1} ref={main} className={styles.main}>
              {invalid && (
                <p className={styles.restoreNotice} role="status">
                  Ссылка устарела — начнём заново
                </p>
              )}
              {screen}
            </main>
            {!fullWidth && (
              <JourneyPreview state={preview} onDeviceChange={setDevice} />
            )}
          </div>
        </div>
      </div>
      {menuOpen && (
        <Menu
          query={query}
          journeyHash={menuJourney}
          links={{
            ...LINKS,
            worklog:
              LINKS.worklog &&
              (evidenceSourceUrl('AI_WORKLOG.md') ?? LINKS.worklog),
          }}
          onClose={() => setMenuOpen(false)}
          returnFocusRef={menuButton}
        />
      )}
    </>
  );
}
