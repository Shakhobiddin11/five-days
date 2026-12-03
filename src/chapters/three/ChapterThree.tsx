import { useLayoutEffect, useRef, useState } from 'react';
import { FEATURE_BY_ID } from '../../content/scenario.ru';
import {
  canAdvance,
  executorFor,
  needsFeaturedReview,
  previewState,
} from '../../engine/selectors';
import type { FeatureId, PreviewState } from '../../engine/types';
import { ChapterLayout, NextChapter, Reveal, Situation, Stage } from '../kit';
import parts from '../parts.module.css';
import { threeStory } from '../story/three.ru';
import type { ChapterProps } from '../types';
import { Day3Decisions } from './ReviewDecisions';

export function ChapterThree({ state, dispatch }: ChapterProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [device, setDevice] = useState<PreviewState['device']>('phone');
  const [focus, setFocus] = useState<FeatureId>('journey');
  const feature = FEATURE_BY_ID[focus];
  const featuredReview = needsFeaturedReview(state);
  const usesAI =
    state.kept.includes(focus) && executorFor(state, focus) === 'ai';
  const checked =
    focus === 'journey' && featuredReview
      ? state.featuredReview === 'found'
      : state.reviewed.includes(focus);
  const gate = canAdvance(state, 'day3');
  const verdict = !featuredReview
    ? 'Вы не поручили сценарий AI. В вашем плане отдельное ревью этой задачи не требуется.'
    : state.featuredReview === 'found'
      ? 'Вы проверили сценарий. Маленькая кнопка не появится в модельном макете.'
      : 'Вы оставили ревью на потом. В модельном макете останется слишком маленькая кнопка.';

  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <ChapterLayout
      kicker="Глава 3 из 5 · Ошибка"
      story={
        <>
          <h1 tabIndex={-1} ref={heading} className={parts.h1}>
            Что нужно проверить?
          </h1>
          <Situation {...threeStory.situation} />
          <Day3Decisions
            state={state}
            dispatch={dispatch}
            onReviewFocus={setFocus}
          />
          {(!featuredReview || state.featuredReview !== 'pending') && (
            <Reveal {...threeStory.proof} verdict={verdict} />
          )}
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
        </>
      }
      product={
        <Stage
          preview={previewState({ ...state, step: 'day4' }, device)}
          label="Как решения о ревью отразятся в макете Дня 4"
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
                      ? 'Проверено в плане. Дефект предотвращён.'
                      : feature.aiFailure.impact,
                  },
                ]
              : []
          }
        />
      }
    />
  );
}
