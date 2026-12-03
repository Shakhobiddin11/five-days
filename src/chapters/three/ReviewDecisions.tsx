import { useEffect, useRef, type Dispatch } from 'react';
import { Provenance } from '../../components/Provenance';
import { decisionCopy as copy } from '../../content/decisionsCopy.ru';
import { FEATURES, FEATURE_BY_ID } from '../../content/scenario.ru';
import type { Action } from '../../engine/actions';
import {
  executorFor,
  hoursLeft,
  needsFeaturedReview,
} from '../../engine/selectors';
import type { FeatureId, RunState } from '../../engine/types';
import { budgetReason, FlawHunt } from '../../journey/FlawHunt';
import styles from '../../journey/Days345.module.css';
import { BackReplay } from './BackReplay';
import proofStyles from './ReviewDecisions.module.css';

type DecisionsProps = {
  state: RunState;
  dispatch: Dispatch<Action>;
  onReviewFocus?: (feature: FeatureId) => void;
};

export function Day3Decisions({
  state,
  dispatch,
  onReviewFocus,
}: DecisionsProps) {
  const analysis = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const reviewResult = useRef<HTMLParagraphElement>(null);
  const focusDecision = useRef(false);
  const hasFeaturedReview = needsFeaturedReview(state);
  const left = hoursLeft(state);
  const reviewHours = FEATURE_BY_ID.journey.aiFailure.reviewHours;
  const reviewable = FEATURES.filter(
    ({ id }) =>
      state.kept.includes(id) &&
      executorFor(state, id) === 'ai' &&
      (id !== 'journey' || !hasFeaturedReview),
  );
  const blocked =
    (hasFeaturedReview &&
      state.featuredReview !== 'found' &&
      Boolean(
        budgetReason(FEATURE_BY_ID.journey.aiFailure.reviewHours, left),
      )) ||
    reviewable.some(
      ({ id, aiFailure }) =>
        !state.reviewed.includes(id) &&
        Boolean(budgetReason(aiFailure.reviewHours, left)),
    );
  const reviewedCount = reviewable.filter(({ id }) =>
    state.reviewed.includes(id),
  ).length;

  useEffect(() => {
    if (!focusDecision.current || state.featuredReview === 'pending') return;
    reviewResult.current?.focus();
    focusDecision.current = false;
  }, [state.featuredReview]);

  function inspectCause() {
    onReviewFocus?.('journey');
    if (analysis.current) analysis.current.open = true;
    summary.current?.focus();
  }

  function recordReview(result: 'found' | 'skipped') {
    onReviewFocus?.('journey');
    focusDecision.current = true;
    dispatch({ type: 'SET_FEATURED_REVIEW', result });
  }

  return (
    <div className={styles.group}>
      <BackReplay
        onInspect={inspectCause}
        review={
          hasFeaturedReview &&
          state.featuredReview !== 'found' &&
          reviewHours <= left
            ? {
                label: `Учесть ревью · ${copy.hours(reviewHours)} по модели`,
                onConfirm: () => recordReview('found'),
              }
            : undefined
        }
      />
      <details className={proofStyles.disclosure} ref={analysis}>
        <summary ref={summary}>Разобрать причину в коде</summary>
        <FlawHunt state={state} dispatch={dispatch} />
      </details>
      {hasFeaturedReview && (
        <div className={proofStyles.reviewDecision}>
          {state.featuredReview === 'pending' ? (
            <>
              <p>
                Проверка кода тратит {copy.hours(reviewHours)} по модели. Вы
                можете продолжить и вернуться к ревью позже.
              </p>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => recordReview('skipped')}
              >
                {copy.skipReview}
              </button>
            </>
          ) : state.featuredReview === 'skipped' ? (
            <p tabIndex={-1} ref={reviewResult} role="status">
              Ревью пропущено. В модели риск остаётся в макете, а проверку можно
              пройти позже.
            </p>
          ) : (
            <p tabIndex={-1} ref={reviewResult} role="status">
              <strong>Проверка учтена.</strong> Риск маленькой кнопки не
              появится в вашем макете.
            </p>
          )}
        </div>
      )}
      {reviewable.length === 0 ? (
        <p>{copy.noReview}</p>
      ) : (
        <details className={proofStyles.disclosure}>
          <summary>
            {copy.reviewSection} · {reviewedCount} из {reviewable.length}
          </summary>
          <div className={styles.group}>
            <p>{copy.reviewGuide}</p>
            {reviewable.map(({ id, title, aiTool, aiFailure }) => {
              const reviewed = state.reviewed.includes(id);
              const reason = reviewed
                ? ''
                : budgetReason(aiFailure.reviewHours, left);
              const reasonId = 'review-budget-' + id;
              return (
                <article
                  key={id}
                  className={styles.card}
                  data-reviewed={reviewed}
                >
                  <div className={styles.row}>
                    <h3>{title}</h3>
                    <Provenance kind="model" />
                  </div>
                  <p className={styles.muted}>{copy.tool[aiTool]}</p>
                  <p>{aiFailure.reviewHint}</p>
                  <label className={styles.toggle}>
                    <input
                      type="checkbox"
                      checked={reviewed}
                      disabled={!!reason}
                      aria-describedby={reason ? reasonId : undefined}
                      onChange={() => {
                        onReviewFocus?.(id);
                        dispatch({ type: 'TOGGLE_REVIEW', feature: id });
                      }}
                    />
                    <span
                      className={styles.toggleIndicator}
                      aria-hidden="true"
                    />
                    {copy.review}: +{copy.hours(aiFailure.reviewHours)}
                  </label>
                  {reviewed && (
                    <p className={styles.checked}>
                      Ревью учтено. Дефект этой задачи предотвращён в модели.
                    </p>
                  )}
                  {reason && (
                    <p id={reasonId} className={styles.reason}>
                      {reason}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </details>
      )}
      {blocked && (
        <div className={styles.card}>
          <p>
            Чтобы найти часы на ревью, пересмотрите назначения или объём релиза.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'day2' })}
            >
              Пересмотреть назначения
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
