import { useEffect, useRef, type Dispatch } from 'react';
import { Provenance } from '../../components/Provenance';
import { decisionCopy as copy } from '../../content/decisionsCopy.ru';
import { FEATURED_CASE_SIMULATION_NOTE } from '../../content/featuredCase.ru';
import { FEATURES, FEATURE_BY_ID } from '../../content/scenario.ru';
import type { Action } from '../../engine/actions';
import {
  executorFor,
  hoursLeft,
  needsFeaturedReview,
} from '../../engine/selectors';
import type { FeatureId, RunState } from '../../engine/types';
import { budgetReason } from '../../journey/FlawHunt';
import styles from '../../journey/Days345.module.css';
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
  const reviewResult = useRef<HTMLParagraphElement>(null);
  const focusDecision = useRef(false);
  const hasFeaturedReview = needsFeaturedReview(state);
  const left = hoursLeft(state);
  const reviewHours = FEATURE_BY_ID.journey.aiFailure.reviewHours;
  const featuredBudget = budgetReason(reviewHours, left);
  const reviewable = FEATURES.filter(
    ({ id }) =>
      state.kept.includes(id) &&
      executorFor(state, id) === 'ai' &&
      (id !== 'journey' || !hasFeaturedReview),
  );
  const blocked =
    (hasFeaturedReview &&
      state.featuredReview !== 'found' &&
      Boolean(featuredBudget)) ||
    reviewable.some(
      ({ id, aiFailure }) =>
        !state.reviewed.includes(id) &&
        Boolean(budgetReason(aiFailure.reviewHours, left)),
    );
  const reviewedCount = reviewable.filter(({ id }) =>
    state.reviewed.includes(id),
  ).length;

  useEffect(() => {
    if (!focusDecision.current) return;
    reviewResult.current?.focus();
    focusDecision.current = false;
  }, [state.featuredReview]);

  function recordReview(result: RunState['featuredReview']) {
    onReviewFocus?.('journey');
    focusDecision.current = true;
    dispatch({ type: 'SET_FEATURED_REVIEW', result });
  }

  return (
    <section className={styles.group} aria-labelledby="review-plan-title">
      <div className={proofStyles.planHeader}>
        <h2 id="review-plan-title">Ревью в вашем плане</h2>
        <p>
          Осталось <strong data-review-hours-left>{copy.hours(left)}</strong>
        </p>
      </div>
      {hasFeaturedReview ? (
        <article className={proofStyles.reviewDecision}>
          <div className={styles.row}>
            <h3>Сценарий пяти дней</h3>
            <Provenance kind="model" />
          </div>
          <p>У навигации свой риск в модели. {FEATURED_CASE_SIMULATION_NOTE}</p>
          <p tabIndex={-1} ref={reviewResult} role="status">
            {state.featuredReview === 'found' ? (
              <>
                <strong>Проверка учтена.</strong> Кнопки сохранят обычный
                размер.
              </>
            ) : state.featuredReview === 'skipped' ? (
              'Ревью пропущено. Риск останется в макете.'
            ) : (
              'Выберите, выделять ли часы на проверку.'
            )}
          </p>
          <div className={styles.actions}>
            {state.featuredReview === 'found' ? (
              <button
                type="button"
                className="button button-secondary"
                onClick={() => recordReview('pending')}
              >
                Отменить ревью
              </button>
            ) : (
              <button
                type="button"
                className="button"
                disabled={!!featuredBudget}
                aria-describedby={
                  featuredBudget ? 'featured-review-budget' : undefined
                }
                onClick={() => recordReview('found')}
              >
                Учесть ревью · {copy.hours(reviewHours)} по модели
              </button>
            )}
            {state.featuredReview === 'pending' && (
              <button
                type="button"
                className="button button-secondary"
                onClick={() => recordReview('skipped')}
              >
                {copy.skipReview}
              </button>
            )}
          </div>
          {state.featuredReview !== 'found' && featuredBudget && (
            <p id="featured-review-budget" className={styles.reason}>
              {featuredBudget}
            </p>
          )}
        </article>
      ) : (
        <p>
          Сценарий собран вручную. В вашем плане для него отдельная проверка AI
          не нужна.
        </p>
      )}
      {reviewable.length > 0 && (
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
    </section>
  );
}
