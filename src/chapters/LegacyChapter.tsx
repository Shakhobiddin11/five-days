import { useState } from 'react';
import { canAdvance, previewState } from '../engine/selectors';
import { STEP_IDS } from '../engine/types';
import { Day3Decisions, Day5Decisions } from '../journey/Days345';
import { ChapterLayout, NextChapter, Stage } from './kit';
import { CHAPTER_TITLES } from './story/chapters.ru';
import type { ChapterProps } from './types';
import styles from './parts.module.css';

/**
 * Temporary body for chapters 3 and 5 until Codex's versions land
 * (CREATIVE-SPEC §7). It keeps the journey playable end to end.
 */
export function LegacyChapter({
  day,
  state,
  dispatch,
  onRelease,
}: ChapterProps & { day: 3 | 5 }) {
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const t = CHAPTER_TITLES[day];
  const gate = canAdvance(state, STEP_IDS[day]);
  const next = day === 3 ? CHAPTER_TITLES[4] : null;
  return (
    <ChapterLayout
      kicker={`Глава ${day} из 5 · ${t.title}`}
      story={
        <>
          <h1 tabIndex={-1} className={styles.h1}>
            {t.question}
          </h1>
          {day === 3 ? (
            <Day3Decisions state={state} dispatch={dispatch} />
          ) : (
            <Day5Decisions
              state={state}
              dispatch={dispatch}
              onRelease={onRelease ?? (() => dispatch({ type: 'RELEASE' }))}
            />
          )}
          {next && (
            <NextChapter
              n={4}
              title={next.title}
              text={next.lines[0]}
              action={
                <button
                  type="button"
                  className="button"
                  disabled={!gate.allowed}
                  onClick={() => dispatch({ type: 'ADVANCE' })}
                >
                  К четвёртой главе
                </button>
              }
            />
          )}
        </>
      }
      product={
        <Stage
          preview={previewState(state, device)}
          label="Ваш продукт"
          onDeviceChange={setDevice}
        />
      }
    />
  );
}
