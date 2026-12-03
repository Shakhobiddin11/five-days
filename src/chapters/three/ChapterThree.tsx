import { useLayoutEffect, useRef, useState } from 'react';
import { FEATURE_BY_ID } from '../../content/scenario.ru';
import {
  canAdvance,
  executorFor,
  needsFeaturedReview,
  previewState,
} from '../../engine/selectors';
import type { FeatureId, PreviewState } from '../../engine/types';
import { FlawHunt } from '../../journey/FlawHunt';
import { ChapterLayout, NextChapter, Situation, Stage } from '../kit';
import parts from '../parts.module.css';
import { threeStory } from '../story/three.ru';
import type { ChapterProps } from '../types';
import { BackReplay, BackReplayProduct, type ReplayPhase } from './BackReplay';
import styles from './ReviewDecisions.module.css';
import { Day3Decisions } from './ReviewDecisions';

export function ChapterThree({ state, dispatch, restored }: ChapterProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const outcome = useRef<HTMLParagraphElement>(null);
  const proof = useRef<HTMLHeadingElement>(null);
  const [phase, setPhase] = useState<ReplayPhase>('ready');
  const featuredReview = needsFeaturedReview(state);
  const [showPlan, setShowPlan] = useState(() =>
    Boolean(
      restored && (!featuredReview || state.featuredReview !== 'pending'),
    ),
  );
  const changedBeat = useRef(false);
  const [device, setDevice] = useState<PreviewState['device']>('phone');
  const [focus, setFocus] = useState<FeatureId>('journey');
  const feature = FEATURE_BY_ID[focus];
  const usesAI =
    state.kept.includes(focus) && executorFor(state, focus) === 'ai';
  const checked =
    focus === 'journey' && featuredReview
      ? state.featuredReview === 'found'
      : state.reviewed.includes(focus);
  const gate = canAdvance(state, 'day3');

  useLayoutEffect(() => {
    if (!changedBeat.current) {
      heading.current?.focus({ preventScroll: true });
      return;
    }
    changedBeat.current = false;
    if (showPlan) heading.current?.focus();
    else if (phase === 'ready' || phase === 'corrected') back.current?.focus();
    else if (phase === 'record') proof.current?.focus();
    else outcome.current?.focus();
  }, [phase, showPlan]);

  function changePhase(next: ReplayPhase) {
    changedBeat.current = true;
    setPhase(next);
  }

  function changeBeat(next: boolean) {
    changedBeat.current = true;
    if (!next) setPhase('ready');
    setShowPlan(next);
  }

  const layout = (
    <ChapterLayout
      kicker="Глава 3 из 5 · Ошибка"
      pinned={showPlan}
      story={
        <>
          <h1 tabIndex={-1} ref={heading} className={parts.h1}>
            Что нужно проверить?
          </h1>
          {showPlan ? (
            <div className={styles.beat}>
              <Day3Decisions
                state={state}
                dispatch={dispatch}
                onReviewFocus={setFocus}
              />
              <button
                type="button"
                className="button button-secondary"
                onClick={() => changeBeat(false)}
              >
                Разобрать реальный случай
              </button>
              <NextChapter
                n={4}
                title="Отделка"
                text="Вы увидите, что можно улучшить в собранном макете и сколько часов на это осталось."
                action={
                  <button
                    type="button"
                    className="button"
                    disabled={!gate.allowed}
                    aria-describedby={gate.allowed ? undefined : 'review-gate'}
                    onClick={() => dispatch({ type: 'ADVANCE' })}
                  >
                    К четвёртой главе
                  </button>
                }
              />
              {!gate.allowed && (
                <p id="review-gate">
                  Учтите проверку сценария в плане или пропустите её.
                </p>
              )}
            </div>
          ) : (
            <>
              {phase === 'ready' && <Situation {...threeStory.situation} />}
              <BackReplay
                phase={phase}
                onPhaseChange={changePhase}
                onContinue={() => changeBeat(true)}
                outcomeRef={outcome}
                proofRef={proof}
                code={
                  <details className={styles.disclosure}>
                    <summary>Разобрать причину в коде</summary>
                    <FlawHunt
                      state={state}
                      dispatch={dispatch}
                      historicalOnly
                    />
                  </details>
                }
              />
            </>
          )}
        </>
      }
      product={
        showPlan ? (
          <Stage
            preview={previewState({ ...state, step: 'day4' }, device)}
            label="Как решения о ревью отразятся в макете четвёртой главы"
            caption="Модель · Предпросмотр последствий"
            onDeviceChange={setDevice}
            fresh={usesAI ? feature.previewBlock : undefined}
            notes={
              usesAI
                ? [
                    {
                      block: feature.previewBlock,
                      tone: checked ? 'fix' : 'risk',
                      text: checked
                        ? 'Ревью учтено'
                        : focus === 'journey'
                          ? 'Риск · маленькие кнопки'
                          : 'Риск без проверки',
                    },
                  ]
                : []
            }
          />
        ) : (
          <BackReplayProduct
            phase={phase}
            backRef={back}
            onPhaseChange={changePhase}
            onSkip={() => changeBeat(true)}
          />
        )
      }
    />
  );
  return <div data-back-replay={showPlan ? undefined : phase}>{layout}</div>;
}
