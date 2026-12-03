import { useEffect, useRef, type Dispatch } from 'react';
import { Provenance } from '../../components/Provenance';
import { decisionCopy as copy } from '../../content/decisionsCopy.ru';
import { FEATURED_CASE_SIMULATION_NOTE } from '../../content/featuredCase.ru';
import { FEATURES, FEATURE_BY_ID } from '../../content/scenario.ru';
import type { Action } from '../../engine/actions';
import {
  canAdvance,
  executorFor,
  hoursLeft,
  needsFeaturedReview,
} from '../../engine/selectors';
import type { FeatureId, RunState } from '../../engine/types';
import { budgetReason } from '../../journey/FlawHunt';
import styles from '../../journey/Days345.module.css';
import { NextChapter } from '../kit';
import parts from '../parts.module.css';
import { threeStory } from '../story/three.ru';
import proofStyles from './ReviewDecisions.module.css';

type DecisionsProps = {
  state: RunState;
  dispatch: Dispatch<Action>;
  onReviewFocus?: (feature: FeatureId) => void;
};

function showDecision(id: string) {
  const heading = document.getElementById(id);
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ block: 'center' });
}

export function Day3Decisions({
  state,
  dispatch,
  onReviewFocus,
}: DecisionsProps) {
  const reviewResult = useRef<HTMLParagraphElement>(null);
  const focusDecision = useRef(false);
  const hasFeaturedReview = needsFeaturedReview(state);
  const { allowed } = canAdvance(state, 'day3');
  const left = hoursLeft(state);
  const reviewHours = FEATURE_BY_ID.journey.aiFailure.reviewHours;
  const featuredBudget = budgetReason(reviewHours, left);
  const reviewable = FEATURES.filter(
    ({ id }) =>
      state.kept.includes(id) &&
      executorFor(state, id) === 'ai' &&
      (id !== 'journey' || !hasFeaturedReview),
  );
  const undecided = reviewable.filter(({ id }) => !state.reviewed.includes(id));
  const nextOptional =
    undecided.find(({ aiFailure }) => aiFailure.reviewHours <= left) ??
    undecided[0];
  const next = allowed ? nextOptional : FEATURE_BY_ID.journey;
  const total = reviewable.length + Number(hasFeaturedReview);
  const remaining = undecided.length + Number(!allowed);
  const { plan } = threeStory;
  const exitNote = !allowed
    ? plan.gate
    : undecided.length > 0
      ? plan.exitRisk(
          undecided.length,
          undecided.some(({ id }) => !state.fixedDefects.includes(id)),
        )
      : undefined;
  const blocked =
    (hasFeaturedReview &&
      state.featuredReview !== 'found' &&
      Boolean(featuredBudget)) ||
    undecided.some(({ aiFailure }) => aiFailure.reviewHours > left);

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
      <p className={proofStyles.progress} role="status" aria-atomic="true">
        {total === 0
          ? plan.noAI
          : remaining === 0
            ? plan.allDecided
            : plan.decisionCount(remaining, total)}
      </p>
      {next && (
        <button
          type="button"
          className={parts.linkButton}
          aria-controls={`review-task-${next.id}`}
          onClick={() => {
            onReviewFocus?.(next.id);
            showDecision(`review-task-${next.id}`);
          }}
        >
          {plan.nextTask(next.title)}
        </button>
      )}
      {hasFeaturedReview ? (
        <article className={proofStyles.reviewDecision}>
          <div className={styles.row}>
            <h3
              id="review-task-journey"
              tabIndex={-1}
              className={proofStyles.nextTask}
            >
              Сценарий пяти дней
            </h3>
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
              state.fixedDefects.includes('journey') ? (
                'Ревью пропущено. Исправление уже учтено в макете.'
              ) : (
                'Ревью пропущено. Риск останется в макете.'
              )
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
        total > 0 && (
          <p>
            Сценарий собран вручную. В вашем плане для него отдельная проверка
            AI не нужна.
          </p>
        )
      )}
      <NextChapter
        n={4}
        title="Отделка"
        text="Вы увидите, что можно улучшить в собранном макете и сколько часов на это осталось."
        action={
          <div className={proofStyles.exit}>
            {exitNote && <p id="review-exit-options">{exitNote}</p>}
            <button
              type="button"
              id="review-continue"
              className="button"
              disabled={!allowed}
              aria-describedby={exitNote ? 'review-exit-options' : undefined}
              onClick={() => dispatch({ type: 'ADVANCE' })}
            >
              К четвёртой главе
            </button>
          </div>
        }
      />
      {reviewable.length > 0 && (
        <section className={styles.group} aria-labelledby="optional-reviews">
          <h3 id="optional-reviews">{copy.reviewSection}</h3>
          <p>{plan.optional}</p>
          {reviewable.map(({ id, title, aiTool, aiFailure }) => {
            const reviewed = state.reviewed.includes(id);
            const reason = reviewed
              ? ''
              : budgetReason(aiFailure.reviewHours, left);
            const reasonId = 'review-budget-' + id;
            return (
              <article
                key={id}
                className={`${styles.card} ${next?.id === id ? proofStyles.featuredNext : ''}`.trim()}
                data-reviewed={reviewed}
              >
                <div className={styles.row}>
                  <h4
                    id={`review-task-${id}`}
                    tabIndex={-1}
                    className={proofStyles.nextTask}
                  >
                    {title}
                  </h4>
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
                  <span className={styles.toggleIndicator} aria-hidden="true" />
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
        </section>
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
      {reviewable.length > 3 && (
        <button
          type="button"
          className={parts.linkButton}
          aria-controls={allowed ? 'review-continue' : 'review-task-journey'}
          onClick={() =>
            showDecision(allowed ? 'review-continue' : 'review-task-journey')
          }
        >
          {allowed
            ? 'Вернуться к переходу в четвёртую главу'
            : 'Вернуться к решению о сценарии'}
        </button>
      )}
    </section>
  );
}
