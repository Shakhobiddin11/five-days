import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { runHashChange } from '../../app/router';
import { FEATURE_BY_ID } from '../../content/scenario.ru';
import {
  executorFor,
  needsFeaturedReview,
  previewState,
} from '../../engine/selectors';
import type { FeatureId, PreviewState } from '../../engine/types';
import { FlawHunt } from '../../journey/FlawHunt';
import { ChapterLayout, Situation, Stage } from '../kit';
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
  const [planChoice, setPlanChoice] = useState<boolean>();
  const [visit, setVisit] = useState(0);
  const showPlan =
    planChoice ??
    Boolean(
      (restored || visit > 0) &&
      (!featuredReview || state.featuredReview !== 'pending'),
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
  const repaired = state.fixedDefects.includes(focus);

  useEffect(() => {
    let activeHash = window.location.hash;
    function rememberInternalChange() {
      activeHash = window.location.hash;
    }
    function restore() {
      if (activeHash === window.location.hash) return;
      rememberInternalChange();
      changedBeat.current = false;
      setVisit((previous) => previous + 1);
      setPlanChoice(undefined);
      setPhase('ready');
      setFocus('journey');
    }
    window.addEventListener(runHashChange, rememberInternalChange);
    window.addEventListener('hashchange', restore);
    window.addEventListener('popstate', restore);
    return () => {
      window.removeEventListener(runHashChange, rememberInternalChange);
      window.removeEventListener('hashchange', restore);
      window.removeEventListener('popstate', restore);
    };
  }, []);

  useLayoutEffect(() => {
    if (!changedBeat.current) {
      heading.current?.focus({ preventScroll: true });
      return;
    }
    changedBeat.current = false;
    if (showPlan) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'center' });
    } else if (phase === 'ready' || phase === 'corrected')
      back.current?.focus();
    else if (phase === 'record') proof.current?.focus();
    else outcome.current?.focus();
  }, [phase, showPlan, visit]);

  function changePhase(next: ReplayPhase) {
    changedBeat.current = true;
    setPhase(next);
  }

  function changeBeat(next: boolean) {
    changedBeat.current = true;
    if (!next) setPhase('ready');
    setPlanChoice(next);
  }

  function focusReview(id: FeatureId) {
    setPlanChoice(true);
    setFocus(id);
  }

  const layout = (
    <ChapterLayout
      kicker="Глава 3 из 5 · Ошибка"
      pinned={showPlan}
      story={
        <>
          <h1 tabIndex={-1} ref={heading} className={parts.h1}>
            {showPlan
              ? threeStory.plan.heading
              : threeStory.replay[phase].heading}
          </h1>
          <ol className={styles.steps} aria-label="Этапы третьей главы">
            {threeStory.steps.map((step, index) => (
              <li
                key={step}
                aria-current={index === Number(showPlan) ? 'step' : undefined}
              >
                <span aria-hidden="true">0{index + 1}</span> {step}
              </li>
            ))}
          </ol>
          {showPlan ? (
            <div className={styles.beat}>
              <Day3Decisions
                key={visit}
                state={state}
                dispatch={dispatch}
                onReviewFocus={focusReview}
              />
              <button
                type="button"
                className="button button-secondary"
                onClick={() => changeBeat(false)}
              >
                Разобрать реальный случай
              </button>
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
      preview={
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
                      tone: checked || repaired ? 'fix' : 'risk',
                      text: checked
                        ? 'Ревью учтено'
                        : repaired
                          ? 'Исправление учтено'
                          : focus === 'journey'
                            ? 'Риск · маленькие кнопки'
                            : 'Риск без проверки',
                    },
                  ]
                : []
            }
          />
        ) : undefined
      }
      product={
        !showPlan && (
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
