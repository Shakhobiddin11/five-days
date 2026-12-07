import { useEffect, useRef, useState, type Dispatch } from 'react';
import { Provenance } from '../../components/Provenance';
import { decisionCopy as copy } from '../../content/decisionsCopy.ru';
import { FEATURED_CASE_SIMULATION_NOTE } from '../../content/featuredCase.ru';
import { FEATURES, FEATURE_BY_ID } from '../../content/scenario.ru';
import type { Action } from '../../engine/actions';
import {
  canAdvance,
  executorFor,
  hoursBreakdown,
  hoursLeft,
  needsFeaturedReview,
  remainingReviewQuote,
  reviewPrice,
} from '../../engine/selectors';
import type { FeatureId, RunState } from '../../engine/types';
import { budgetReason } from '../../journey/FlawHunt';
import styles from '../../journey/Days345.module.css';
import { NextChapter } from '../kit';
import { mobileChapterTop } from '../kit/ChapterProduct';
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
  if (!heading) return;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'center', behavior: 'instant' });
  const bounds = heading.getBoundingClientRect();
  const header = document.querySelector('[data-journey-header]');
  const panel = heading
    .closest('[data-pinned]')
    ?.querySelector('[data-chapter-product]');
  const panelBounds = panel?.getBoundingClientRect();
  const overlappingPanel =
    panel &&
    panelBounds &&
    getComputedStyle(panel).position === 'sticky' &&
    panelBounds.left < bounds.right &&
    panelBounds.right > bounds.left;
  const visibleTop = Math.max(
    window.innerWidth < 1024
      ? mobileChapterTop()
      : (header?.getBoundingClientRect().bottom ?? 0),
    overlappingPanel ? panelBounds.bottom : 0,
  );
  if (bounds.top < visibleTop + 12) {
    window.scrollBy({ top: bounds.top - visibleTop - 12, behavior: 'instant' });
  }
}

function reviewCost(hours: number) {
  return `${hours > 0 ? '+' : ''}${copy.hours(hours)}`;
}

export function Day3Decisions({
  state,
  dispatch,
  onReviewFocus,
}: DecisionsProps) {
  const reviewResult = useRef<HTMLParagraphElement>(null);
  const focusDecision = useRef(false);
  const [lastDecision, setLastDecision] = useState<FeatureId>();
  const hasFeaturedReview = needsFeaturedReview(state);
  const { allowed } = canAdvance(state, 'day3');
  const left = hoursLeft(state);
  const available = Math.max(0, left);
  const featuredPrice = reviewPrice(state, 'journey');
  const featuredBudget = budgetReason(featuredPrice.additional, available);
  const reviewable = FEATURES.filter(
    ({ id }) =>
      state.kept.includes(id) &&
      executorFor(state, id) === 'ai' &&
      (id !== 'journey' || !hasFeaturedReview),
  ).map((feature) => ({ ...feature, price: reviewPrice(state, feature.id) }));
  const undecided = reviewable.filter(({ id }) => !state.reviewed.includes(id));
  const nextOptional =
    undecided.find(({ price }) => price.additional <= available) ??
    undecided[0];
  const next = allowed ? nextOptional : FEATURE_BY_ID.journey;
  const total = reviewable.length + Number(hasFeaturedReview);
  const remaining = undecided.length + Number(!allowed);
  const { plan } = threeStory;
  const quote = remainingReviewQuote(state);
  const bulkReason = budgetReason(quote.additional, available);
  const includesSkipped =
    hasFeaturedReview && state.featuredReview === 'skipped';
  const bulkDescription = [
    'review-bulk-scope',
    bulkReason || quote.replacedFixes > 0 ? 'review-bulk-note' : undefined,
    includesSkipped ? 'review-bulk-skipped' : undefined,
  ]
    .filter(Boolean)
    .join(' ');
  const reviewedCount = total - quote.features.length;
  const skippedCount = total - reviewedCount - remaining;
  const showNextAtLastDecision =
    lastDecision === 'journey' && hasFeaturedReview
      ? state.featuredReview !== 'pending'
      : lastDecision !== undefined && state.reviewed.includes(lastDecision);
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
    undecided.some(({ price }) => price.additional > available);

  useEffect(() => {
    if (!focusDecision.current) return;
    reviewResult.current?.focus();
    focusDecision.current = false;
  }, [state.featuredReview]);

  function recordReview(result: RunState['featuredReview']) {
    onReviewFocus?.('journey');
    focusDecision.current = true;
    setLastDecision(result === 'pending' ? undefined : 'journey');
    dispatch({ type: 'SET_FEATURED_REVIEW', result });
  }

  const nextTask = next && (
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
  );

  return (
    <section className={styles.group} aria-labelledby="review-plan-title">
      <div className={proofStyles.planHeader}>
        <h2 id="review-plan-title">Ревью в вашем плане</h2>
        <p>
          Осталось <strong data-review-hours-left>{copy.hours(left)}</strong>
        </p>
      </div>
      {total > 0 && (
        <>
          <p>{plan.bridge}</p>
          <div className={proofStyles.context}>
            <Provenance kind="model" />
            <p>{plan.objective}</p>
          </div>
        </>
      )}
      <p className={proofStyles.progress} role="status" aria-atomic="true">
        {total === 0
          ? plan.noAI
          : remaining === 0
            ? plan.allDecided
            : plan.decisionCount(remaining, total)}
      </p>
      {(quote.features.length > 0 || reviewable.length > 0) && (
        <div className={proofStyles.planActions}>
          {!showNextAtLastDecision && nextTask}
          {quote.features.length > 0 && (
            <div className={proofStyles.bulk}>
              <button
                type="button"
                className="button button-secondary"
                disabled={Boolean(bulkReason)}
                aria-describedby={bulkDescription}
                onClick={() => {
                  onReviewFocus?.(quote.features[0]!);
                  setLastDecision(undefined);
                  dispatch({ type: 'REVIEW_ALL_AI_TASKS' });
                  requestAnimationFrame(() => showDecision('review-summary'));
                }}
              >
                {plan.bulk(reviewCost(quote.additional))}
              </button>
              <p id="review-bulk-scope" className={styles.muted}>
                {plan.bulkScope(quote.features.length)}
              </p>
              {(bulkReason || quote.replacedFixes > 0) && (
                <p
                  id="review-bulk-note"
                  className={bulkReason ? styles.reason : styles.muted}
                >
                  {bulkReason ||
                    plan.bulkCredit(
                      copy.hours(quote.review),
                      copy.hours(quote.replacedFixes),
                    )}
                </p>
              )}
              {includesSkipped && (
                <p id="review-bulk-skipped" className={styles.muted}>
                  {plan.bulkIncludesSkipped}
                </p>
              )}
            </div>
          )}
          <div className={styles.actions}>
            {reviewable.length > 0 && (
              <button
                type="button"
                className={parts.linkButton}
                aria-controls="review-summary"
                onClick={() => showDecision('review-summary')}
              >
                {plan.goToSummary}
              </button>
            )}
          </div>
        </div>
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
                  featuredBudget || featuredPrice.replacedFixes > 0
                    ? 'featured-review-budget'
                    : undefined
                }
                onClick={() => recordReview('found')}
              >
                Учесть ревью · {copy.hours(featuredPrice.additional)} по модели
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
          {state.featuredReview !== 'found' &&
            (featuredBudget || featuredPrice.replacedFixes > 0) && (
              <p
                id="featured-review-budget"
                className={featuredBudget ? styles.reason : styles.muted}
              >
                {featuredBudget ||
                  plan.bulkCredit(
                    copy.hours(featuredPrice.review),
                    copy.hours(featuredPrice.replacedFixes),
                  )}
              </p>
            )}
          {showNextAtLastDecision && lastDecision === 'journey' && nextTask}
        </article>
      ) : (
        total > 0 && (
          <p>
            Сценарий собран вручную. В вашем плане для него отдельная проверка
            AI не нужна.
          </p>
        )
      )}
      {reviewable.length > 0 && (
        <section className={styles.group} aria-labelledby="optional-reviews">
          <h3 id="optional-reviews">{copy.reviewSection}</h3>
          <p>{plan.optional}</p>
          {reviewable.map(({ id, title, aiTool, aiFailure, price }) => {
            const reviewed = state.reviewed.includes(id);
            const reason = reviewed
              ? ''
              : budgetReason(price.additional, available);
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
                    aria-describedby={
                      reason || price.replacedFixes > 0 ? reasonId : undefined
                    }
                    onChange={() => {
                      onReviewFocus?.(id);
                      setLastDecision(reviewed ? undefined : id);
                      dispatch({ type: 'TOGGLE_REVIEW', feature: id });
                    }}
                  />
                  <span className={styles.toggleIndicator} aria-hidden="true" />
                  {copy.review}: {reviewCost(price.additional)}
                </label>
                <p className={reviewed ? styles.checked : styles.muted}>
                  {reviewed
                    ? 'Ревью учтено. Дефект этой задачи предотвращён в модели.'
                    : state.fixedDefects.includes(id)
                      ? 'Без ревью · исправление учтено в макете.'
                      : 'Без ревью · риск останется в макете.'}
                </p>
                {(reason || price.replacedFixes > 0) && (
                  <p
                    id={reasonId}
                    className={reason ? styles.reason : styles.muted}
                  >
                    {reason ||
                      plan.bulkCredit(
                        copy.hours(price.review),
                        copy.hours(price.replacedFixes),
                      )}
                  </p>
                )}
                {showNextAtLastDecision && lastDecision === id && nextTask}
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
      <section className={proofStyles.summary} aria-labelledby="review-summary">
        <h3 id="review-summary" tabIndex={-1}>
          {plan.summary}
        </h3>
        <dl className={proofStyles.totals}>
          <div>
            {total === 0 ? (
              <>
                <dt>Ревью задач AI</dt>
                <dd>Не требуется</dd>
              </>
            ) : (
              <>
                <dt>Проверено</dt>
                <dd>
                  {reviewedCount} из {total}
                </dd>
              </>
            )}
          </div>
          <div>
            <dt>Без решения</dt>
            <dd>{remaining}</dd>
          </div>
          {skippedCount > 0 && (
            <div>
              <dt>Ревью пропущено</dt>
              <dd>{skippedCount}</dd>
            </div>
          )}
          <div>
            <dt>Ревью по модели</dt>
            <dd>{copy.hours(hoursBreakdown(state).review)}</dd>
          </div>
          <div>
            <dt>Свободно</dt>
            <dd>{copy.hours(left)}</dd>
          </div>
        </dl>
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
                {allowed && undecided.length > 0
                  ? plan.continueSkipping
                  : plan.continue}
              </button>
              {!allowed && (
                <button
                  type="button"
                  className={parts.linkButton}
                  aria-controls="review-task-journey"
                  onClick={() => showDecision('review-task-journey')}
                >
                  К решению о сценарии
                </button>
              )}
            </div>
          }
        />
      </section>
    </section>
  );
}
