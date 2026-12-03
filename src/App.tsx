import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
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
import { Opening } from './chapters/opening/Opening';
import { TopBar } from './components/TopBar';
import { Menu } from './components/Menu';
import { COPY } from './content/copy.ru';
import { evidenceSourceUrl } from './content/evidence';
import { LINKS } from './content/links';
import { BUDGET_HOURS, MANDATORY_FEATURE_IDS } from './content/scenario.ru';
import { createRun, MY_WEEK } from './engine/presets';
import { reducer } from './engine/reducer';
import { hoursUsed, minBuildHours } from './engine/selectors';
import { STEP_IDS, type PreviewState } from './engine/types';
import { getDefaultPreviewDevice } from './preview/DeviceFrame';
import type { PreflightFinding } from './qa/runPreflight';
import { ReleaseCue } from './screens/Release';
import { Finale } from './screens/Finale';
import styles from './components/Shell.module.css';

const ReferencePage = lazy(() => import('./app/ReferencePage'));
const ChapterScreen = lazy(() =>
  import('./chapters/ChapterScreen').then(({ ChapterScreen }) => ({
    default: ChapterScreen,
  })),
);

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
  const [releaseCueRun, setReleaseCueRun] = useState<string>();
  const [releaseReport, setReleaseReport] = useState<{
    run: string;
    findings: readonly PreflightFinding[];
  }>();
  const menuButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const journey = useRef<string>(null);

  useEffect(() => {
    if (redirect) navigate(redirect.route, redirect.params, { replace: true });
  }, [navigate, redirect]);

  useEffect(() => {
    if (route !== 'workflow' && route !== 'stack')
      journey.current = buildHash(route, { day: params.day }, query);
  }, [route, params.day, query]);

  useLayoutEffect(() => {
    if (route !== 'workflow' && route !== 'stack') {
      main.current
        ?.querySelector<HTMLHeadingElement>('h1')
        ?.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }, [route, params.day]);

  useEffect(() => {
    const reset = () => setReleaseCueRun(undefined);
    window.addEventListener('popstate', reset);
    return () => window.removeEventListener('popstate', reset);
  }, []);

  const day = route === 'day' ? params.day : undefined;
  const playedFinale = route === 'finale' && state.mode === 'play';
  const used =
    day === 1
      ? minBuildHours(state)
      : day || playedFinale
        ? hoursUsed(state)
        : 0;
  const progress = Math.min(1, used / BUDGET_HOURS);
  const returning = state.mode === 'play' && state.step !== 'intro';

  let screen;
  switch (route) {
    case 'day':
      screen = (
        <ReferenceBoundary key={day} message="Не удалось открыть главу">
          <Suspense fallback={<p role="status">Открываем главу…</p>}>
            <ChapterScreen
              day={day ?? 1}
              entering={
                edited &&
                STEP_IDS.indexOf(state.furthest) <= STEP_IDS.indexOf(state.step)
              }
              state={state}
              dispatch={dispatch}
              onRelease={(findings?: readonly PreflightFinding[]) => {
                const action = { type: 'RELEASE' } as const;
                const released = reducer(state, action);
                if (released === state) return;
                const run = withRunQuery('', released);
                setReleaseCueRun(run);
                setReleaseReport(
                  findings && state.preflightRun
                    ? {
                        run,
                        findings,
                      }
                    : undefined,
                );
                dispatch(action);
              }}
            />
          </Suspense>
        </ReferenceBoundary>
      );
      break;
    case 'release':
    case 'finale': {
      const run = withRunQuery('', state);
      screen = (
        <>
          {releaseCueRun === run && <ReleaseCue />}
          <Finale
            state={state}
            query={query}
            preflightFindings={
              releaseReport?.run === run ? releaseReport.findings : undefined
            }
            device={device}
            onDeviceChange={setDevice}
            onRestart={() =>
              navigate('intro', undefined, { query: withoutRunQuery(query) })
            }
            onRevisit={() => dispatch({ type: 'GO_TO_STEP', step: 'day5' })}
          />
        </>
      );
      break;
    }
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
        <Opening
          returning={returning}
          onStart={() => {
            if (returning) {
              const next = routeForStep(state.step);
              navigate(next.route, next.params, { query });
              return;
            }
            setReleaseReport(undefined);
            setReleaseCueRun(undefined);
            dispatch({
              type: 'LOAD_RUN',
              state: {
                ...createRun(),
                kept: [...MANDATORY_FEATURE_IDS],
                step: 'day1',
                furthest: 'day1',
              },
            });
          }}
          onRecruiter={() =>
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
          <div className={`${styles.layout} ${styles.layoutFull}`}>
            <main id="main" tabIndex={-1} ref={main} className={styles.main}>
              {invalid && (
                <p className={styles.restoreNotice} role="status">
                  Ссылка устарела. Можно начать новую симуляцию.
                </p>
              )}
              {screen}
            </main>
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
