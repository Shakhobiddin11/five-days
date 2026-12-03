import { useEffect, useReducer, useState, useSyncExternalStore } from 'react';
import { ChapterScreen } from '../chapters/ChapterScreen';
import { Recap } from '../chapters/finale/Recap';
import { Opening } from '../chapters/opening/Opening';
import { CHAPTER_TITLES } from '../chapters/story/chapters.ru';
import { MANDATORY_FEATURE_IDS } from '../content/scenario.ru';
import { createRun } from '../engine/presets';
import { reducer } from '../engine/reducer';
import { STEP_IDS, type RunState } from '../engine/types';
import styles from './p73.module.css';

// Temporary P7.3 harness (claude/p7.3-chapters only). It plays the real
// chapters on the real engine until Codex wires them into App.tsx:
// #/p73 is the opening, #/p73/play is the week.
const KEY = 'p73:run';

function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}
const playing = () => window.location.hash.split('?', 1)[0] === '#/p73/play';

function fresh(): RunState {
  return {
    ...createRun(),
    step: 'day1',
    furthest: 'day1',
    kept: [...MANDATORY_FEATURE_IDS],
  };
}

function load(): RunState {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved)
      return reducer(fresh(), {
        type: 'LOAD_RUN',
        state: JSON.parse(saved) as RunState,
      });
  } catch {
    /* start over */
  }
  return fresh();
}

export default function Prototype() {
  const play = useSyncExternalStore(subscribe, playing);
  const [state, dispatch] = useReducer(reducer, undefined, load);
  // Like RunProvider's `edited`: false for a restored run.
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  const day = STEP_IDS.indexOf(state.step);
  const inChapter = play && day >= 1 && day <= 5;

  useEffect(() => {
    document.title = !play
      ? 'ПЯТЬ ДНЕЙ — P7.3'
      : inChapter
        ? `Глава ${day}. ${CHAPTER_TITLES[day as 1].title} — ПЯТЬ ДНЕЙ`
        : 'Итоги недели — ПЯТЬ ДНЕЙ';
    window.scrollTo(0, 0);
  }, [play, inChapter, day]);

  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#p73-main">
        К содержанию
      </a>
      <header className={styles.top}>
        <a href="#/p73" className={styles.wordmark}>
          ПЯТЬ ДНЕЙ
        </a>
        <span className={styles.badge}>Сборка P7.3</span>
        {inChapter && (
          <ol className={styles.chapters} aria-label="Главы">
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <li key={n} aria-current={n === day ? 'step' : undefined}>
                <span aria-hidden="true">{n}</span>
                <span className={styles.chapterName}>
                  {CHAPTER_TITLES[n].title}
                </span>
              </li>
            ))}
          </ol>
        )}
        <a href="#/" className={styles.topLink}>
          Текущая версия
        </a>
      </header>
      <main id="p73-main" className={styles.main}>
        {!play ? (
          <Opening
            returning={state.furthest !== 'day1'}
            onStart={() => {
              setEntered(true);
              window.location.hash = '#/p73/play';
            }}
            onRecruiter={() => {
              window.location.hash = '#/workflow';
            }}
          />
        ) : inChapter ? (
          <ChapterScreen
            key={state.step}
            day={day}
            entered={entered}
            state={state}
            dispatch={(action) => {
              setEntered(true);
              dispatch(action);
            }}
          />
        ) : (
          <>
            <Recap state={state} />
            <p>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => dispatch({ type: 'LOAD_RUN', state: fresh() })}
              >
                Пройти неделю заново
              </button>
            </p>
          </>
        )}
      </main>
    </div>
  );
}
