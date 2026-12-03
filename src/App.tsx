import {
  lazy,
  Suspense,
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
import { ReferenceBoundary } from './app/ReferenceBoundary';
import { buildHash } from './app/router';
import { RunProvider, useRun } from './app/RunProvider';
import { withoutRunQuery, withRunQuery } from './app/runUrl';
import { useHashRoute } from './app/useHashRoute';
import { TopBar } from './components/TopBar';
import { Menu } from './components/Menu';
import { COPY } from './content/copy.ru';
import { evidenceSourceUrl } from './content/evidence';
import { LINKS } from './content/links';
import { BUDGET_HOURS } from './content/scenario.ru';
import { createRun, MY_WEEK } from './engine/presets';
import { reducer } from './engine/reducer';
import {
  hoursLeft,
  hoursUsed,
  minBuildHours,
  previewState,
} from './engine/selectors';
import type { PreviewState } from './engine/types';
import { JourneyPreview } from './journey/JourneyPreview';
import { getDefaultPreviewDevice } from './preview/DeviceFrame';
import type { PreflightFinding } from './qa/runPreflight';
import { Intro } from './screens/Intro';
import { Day } from './screens/Day';
import { Release } from './screens/Release';
import { Finale } from './screens/Finale';
import styles from './components/Shell.module.css';

const ReferencePage = lazy(() => import('./app/ReferencePage'));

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
  const { state, invalid, edited, dispatch } = useRun();
  const [device, setDevice] = useState<PreviewState['device']>(() =>
    getDefaultPreviewDevice(window.innerWidth),
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuJourney, setMenuJourney] = useState('#/');
  const [releaseOrigin, setReleaseOrigin] = useState<DOMRect | null>(null);
  const [releaseReport, setReleaseReport] = useState<{
    run: string;
    findings: readonly PreflightFinding[];
  }>();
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
    if (route !== 'release' && route !== 'workflow' && route !== 'stack') {
      main.current
        ?.querySelector<HTMLHeadingElement>('h1')
        ?.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }, [route, params.day]);

  const day = route === 'day' ? params.day : undefined;
  const showPreview = route === 'day';
  const used = day === 1 ? minBuildHours(state) : day ? hoursUsed(state) : 0;
  const progress = Math.min(1, used / BUDGET_HOURS);
  const preview = previewState(state, device);

  let screen;
  switch (route) {
    case 'day':
      screen = (
        <Day
          key={day}
          day={day ?? 1}
          state={state}
          dispatch={dispatch}
          onRelease={(findings?: readonly PreflightFinding[]) => {
            captureReleaseOrigin();
            const action = { type: 'RELEASE' } as const;
            setReleaseReport(
              findings && state.preflightRun
                ? {
                    run: withRunQuery('', reducer(state, action)),
                    findings,
                  }
                : undefined,
            );
            dispatch(action);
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
          preflightFindings={
            releaseReport?.run === withRunQuery('', state)
              ? releaseReport.findings
              : undefined
          }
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
    case 'stack':
      screen = (
        <ReferenceBoundary key={route}>
          <Suspense fallback={<p role="status">Загружаем справку…</p>}>
            <ReferencePage route={route} />
          </Suspense>
        </ReferenceBoundary>
      );
      break;
    default:
      screen = (
        <Intro
          onStart={() => {
            setReleaseReport(undefined);
            dispatch({
              type: 'LOAD_RUN',
              state: { ...createRun(), step: 'day1', furthest: 'day1' },
            });
          }}
          onWatch={() =>
            navigate('finale', undefined, {
              query: withRunQuery(query, MY_WEEK),
            })
          }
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
              day
                ? {
                    used,
                    budget: BUDGET_HOURS,
                    estimate: day === 1,
                  }
                : undefined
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
            className={`${styles.layout} ${showPreview ? '' : styles.layoutFull}`}
          >
            <main id="main" tabIndex={-1} ref={main} className={styles.main}>
              {invalid && (
                <p className={styles.restoreNotice} role="status">
                  Ссылка устарела. Можно начать новую симуляцию.
                </p>
              )}
              {screen}
            </main>
            {showPreview && (
              <JourneyPreview
                day={day ?? 1}
                run={state}
                edited={edited}
                overBudget={hoursLeft(state) < 0}
                state={preview}
                onDeviceChange={setDevice}
              />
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
