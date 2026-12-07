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
import { TopBar } from './components/TopBar';
import { Menu } from './components/Menu';
import { COPY } from './content/copy.ru';
import { evidenceSourceUrl } from './content/evidence';
import { LINKS } from './content/links';
import { BUDGET_HOURS, MANDATORY_FEATURE_IDS } from './content/scenario.ru';
import { createRun, MY_WEEK } from './engine/presets';
import { reducer } from './engine/reducer';
import { canAdvance, hoursUsed } from './engine/selectors';
import { STEP_IDS, type PreviewState } from './engine/types';
import { getDefaultPreviewDevice } from './preview/DeviceFrame';
import { ChapterOne } from './p73/ChapterOne';
import { Opening } from './p73/Opening';
import protectedStyles from './p73/p73.module.css';
import type { PreflightFinding } from './qa/runPreflight';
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
  const [menuHash, setMenuHash] = useState<string>();
  const menuOpen = menuHash === hash;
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
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useLayoutEffect(() => {
    if (route !== 'workflow' && route !== 'stack') {
      main.current
        ?.querySelector<HTMLHeadingElement>('h1')
        ?.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }, [route, params.day]);

  useEffect(() => {
    const reset = () => {
      setReleaseCueRun(undefined);
      setMenuHash(undefined);
    };
    window.addEventListener('popstate', reset);
    return () => window.removeEventListener('popstate', reset);
  }, []);

  const day = route === 'day' ? params.day : undefined;
  const playedFinale = route === 'finale' && state.mode === 'play';
  const used = day || playedFinale ? hoursUsed(state) : 0;
  const progress = Math.min(1, used / BUDGET_HOURS);
  const returning = state.mode === 'play' && state.step !== 'intro';
  const entering =
    day !== undefined &&
    state.step === STEP_IDS[day] &&
    edited &&
    state.furthest === state.step;

  function openMenu() {
    const current = routeForStep(state.step);
    setMenuJourney(
      journey.current ?? buildHash(current.route, current.params, query),
    );
    setMenuHash(hash);
  }

  let screen;
  switch (route) {
    case 'day': {
      if (day === 1) {
        const gate = canAdvance(state, 'day1');
        const nextRun = reducer(state, { type: 'ADVANCE' });
        screen = (
          <ChapterOne
            kept={state.kept}
            restored={!entering || state.step !== 'day1'}
            onToggleFeature={(feature) =>
              dispatch({ type: 'TOGGLE_FEATURE', feature })
            }
            canAdvance={gate.allowed}
            advanceReason={gate.reason}
            continueHref={buildHash(
              'day',
              { day: 2 },
              withRunQuery(query, nextRun),
            )}
            onContinue={() => dispatch({ type: 'ADVANCE' })}
          />
        );
        break;
      }
      screen = (
        <ReferenceBoundary key={day} message="Не удалось открыть главу">
          <Suspense fallback={<p role="status">Открываем главу…</p>}>
            <ChapterScreen
              day={day ?? 1}
              entering={entering}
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
    }
    case 'release':
    case 'finale': {
      const run = withRunQuery('', state);
      screen = (
        <Finale
          state={state}
          query={query}
          showReleaseCue={releaseCueRun === run}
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
          resumeLabel={
            state.step === 'day1' ? undefined : 'Продолжить с места остановки'
          }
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
      {route === 'intro' || day === 1 ? (
        <div className={protectedStyles.shell}>
          <header className={protectedStyles.top}>
            <a
              href={buildHash('intro', undefined, query)}
              className={protectedStyles.wordmark}
            >
              {COPY.wordmark}
            </a>
            <span className={protectedStyles.badge}>Проект для MOX</span>
            {day === 1 && (
              <ol className={protectedStyles.chapters} aria-label="Главы">
                {['Обещание', 'Команда', 'Ошибка', 'Отделка', 'Выпуск'].map(
                  (name, index) => (
                    <li
                      key={name}
                      aria-current={index === 0 ? 'step' : undefined}
                    >
                      <span aria-hidden="true">{index + 1}</span>
                      <span className={protectedStyles.chapterName}>
                        {name}
                      </span>
                    </li>
                  ),
                )}
              </ol>
            )}
            <button
              ref={menuButton}
              type="button"
              className={`${protectedStyles.topLink} ${styles.protectedMenu}`}
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? 'site-menu' : undefined}
              onClick={openMenu}
            >
              {COPY.menu}
            </button>
          </header>
          <main
            id="main"
            tabIndex={-1}
            ref={main}
            className={protectedStyles.main}
          >
            {invalid && <RestoreNotice />}
            {screen}
          </main>
        </div>
      ) : (
        <div
          className={styles.tint}
          style={{ '--progress': progress } as CSSProperties}
        >
          <div className={styles.shell}>
            <TopBar
              day={day}
              hours={
                day
                  ? { used, budget: BUDGET_HOURS, estimate: false }
                  : undefined
              }
              menuOpen={menuOpen}
              onMenu={openMenu}
              menuButtonRef={menuButton}
            />
            <div className={styles.layout}>
              <main id="main" tabIndex={-1} ref={main} className={styles.main}>
                {invalid && <RestoreNotice />}
                {screen}
              </main>
            </div>
          </div>
        </div>
      )}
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
          onClose={() => setMenuHash(undefined)}
          returnFocusRef={menuButton}
        />
      )}
    </>
  );
}

function RestoreNotice() {
  return (
    <p className={styles.restoreNotice} role="status">
      Ссылка устарела. Можно начать новую симуляцию.
    </p>
  );
}
