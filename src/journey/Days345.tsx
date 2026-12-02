import { useEffect, useRef, useState, type Dispatch } from 'react';
import { COPY } from '../content/copy.ru';
import { decisionCopy as copy } from '../content/decisionsCopy.ru';
import {
  FEATURES,
  FEATURE_BY_ID,
  LAYERS,
  LAYER_BY_ID,
} from '../content/scenario.ru';
import type { Action } from '../engine/actions';
import {
  executorFor,
  hoursLeft,
  needsFeaturedReview,
  predictedFindings,
} from '../engine/selectors';
import { CHECK_IDS, type RunState } from '../engine/types';
import { runPreflight, type PreflightFinding } from '../qa/runPreflight';
import { budgetReason, FlawHunt } from './FlawHunt';
import styles from './Days345.module.css';

type DecisionsProps = { state: RunState; dispatch: Dispatch<Action> };

export function Day3Decisions({ state, dispatch }: DecisionsProps) {
  const hasFeaturedReview = needsFeaturedReview(state);
  const left = hoursLeft(state);
  const reviewable = FEATURES.filter(
    ({ id }) =>
      state.kept.includes(id) &&
      executorFor(state, id) === 'ai' &&
      (id !== 'journey' || !hasFeaturedReview),
  );

  return (
    <div className={styles.group}>
      <FlawHunt state={state} dispatch={dispatch} />
      <section className={styles.group} aria-labelledby="review-list-title">
        <h2 id="review-list-title">{copy.reviewSection}</h2>
        {reviewable.length === 0 && <p>{copy.noReview}</p>}
        {reviewable.map(({ id, title, aiTool, aiFailure }) => {
          const reviewed = state.reviewed.includes(id);
          const reason = reviewed
            ? ''
            : budgetReason(aiFailure.reviewHours, left);
          const reasonId = 'review-budget-' + id;
          return (
            <article key={id} className={styles.card}>
              <div className={styles.row}>
                <h3>{title}</h3>
                <span className={styles.badge}>{copy.model}</span>
              </div>
              <p className={styles.muted}>{copy.tool[aiTool]}</p>
              <p>{aiFailure.reviewHint}</p>
              <label className={styles.toggle}>
                <input
                  type="checkbox"
                  checked={reviewed}
                  disabled={!!reason}
                  aria-describedby={reason ? reasonId : undefined}
                  onChange={() =>
                    dispatch({ type: 'TOGGLE_REVIEW', feature: id })
                  }
                />
                {copy.review}: +{copy.hours(aiFailure.reviewHours)}
              </label>
              {reason && (
                <p id={reasonId} className={styles.reason}>
                  {reason}
                </p>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}

export function Day4Decisions({ state, dispatch }: DecisionsProps) {
  const left = hoursLeft(state);
  return (
    <div className={styles.group}>
      {LAYERS.map(({ id, title, summary, hours }) => {
        const enabled = state.layers.includes(id);
        const reason = enabled ? '' : budgetReason(hours, left);
        const reasonId = 'layer-budget-' + id;
        return (
          <article key={id} className={styles.card}>
            <div className={styles.row}>
              <label className={styles.toggle}>
                <input
                  type="checkbox"
                  checked={enabled}
                  disabled={!!reason}
                  aria-describedby={reason ? reasonId : undefined}
                  onChange={() => dispatch({ type: 'TOGGLE_LAYER', layer: id })}
                />
                {title} · +{copy.hours(hours)}
              </label>
              <span className={styles.badge}>{copy.model}</span>
            </div>
            <p>{summary}</p>
            {reason && (
              <p id={reasonId} className={styles.reason}>
                {reason}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}

type Measurement = {
  planKey: string;
  attempt: number;
  findings: PreflightFinding[] | null;
};

function usePreflightResult({ state, dispatch }: DecisionsProps) {
  const [attempt, setAttempt] = useState(0);
  const [measurement, setMeasurement] = useState<Measurement>();
  const planKey = JSON.stringify([
    state.kept,
    state.executors,
    state.reviewed,
    state.featuredReview,
    state.layers,
    state.fixedDefects,
  ]);
  const result =
    measurement?.planKey === planKey && measurement.attempt === attempt
      ? measurement
      : undefined;
  const pending =
    (attempt > 0 || state.preflightRun || Boolean(measurement?.findings)) &&
    !result;

  useEffect(() => {
    if (!pending) return;
    const controller = new AbortController();
    void runPreflight(state, { signal: controller.signal }).then(
      (findings) => {
        if (controller.signal.aborted) return;
        setMeasurement({ planKey, attempt, findings });
        dispatch({ type: 'RUN_PREFLIGHT' });
      },
      () => {
        if (!controller.signal.aborted)
          setMeasurement({ planKey, attempt, findings: null });
      },
    );
    return () => controller.abort();
  }, [attempt, dispatch, pending, planKey, state]);

  return {
    result,
    planKey,
    pending,
    run: () => setAttempt((value) => value + 1),
  };
}

function FindingRow({
  finding,
  left,
  accepted,
  dispatch,
  accept,
}: {
  finding: PreflightFinding;
  left: number;
  accepted: boolean;
  dispatch: Dispatch<Action>;
  accept: () => void;
}) {
  const measured = finding.detection !== 'rule';
  const unexpected = finding.detection === 'unexpected';
  const source = unexpected ? null : finding.source;
  const label =
    source?.kind === 'defect'
      ? FEATURE_BY_ID[source.feature].title
      : source?.kind === 'missingLayer'
        ? LAYER_BY_ID[source.layer].title
        : copy.interfaceSource;
  const fixHours = unexpected ? 0 : finding.fixHours;
  const reason = source ? budgetReason(fixHours, left) : '';
  const reasonId = 'fix-budget-' + finding.key;

  function fix() {
    if (!source) return;
    dispatch(
      source.kind === 'defect'
        ? { type: 'FIX_DEFECT', feature: source.feature }
        : { type: 'TOGGLE_LAYER', layer: source.layer },
    );
  }

  return (
    <article
      className={styles.finding}
      data-finding-key={finding.key}
      data-finding-detection={finding.detection}
    >
      <div className={styles.row}>
        <strong>{finding.title}</strong>
        <span className={measured ? styles.realBadge : styles.badge}>
          {measured ? copy.measured : copy.modelRule}
        </span>
      </div>
      <p>{finding.impact}</p>
      <p className={styles.muted}>
        {copy.source}: {label}
      </p>
      {finding.detection === 'rule' && (
        <p className={styles.muted}>{finding.note}</p>
      )}
      <div className={styles.actions}>
        {source && (
          <button
            type="button"
            className="button button-secondary"
            disabled={!!reason}
            aria-describedby={reason ? reasonId : undefined}
            onClick={fix}
          >
            {source.kind === 'defect' ? copy.fixAction : copy.layerAction}: +
            {copy.hours(fixHours)}
          </button>
        )}
        {accepted ? (
          <span className={styles.muted}>{copy.accepted}</span>
        ) : (
          <button
            type="button"
            className="button button-secondary"
            onClick={accept}
          >
            {copy.accept}
          </button>
        )}
      </div>
      {reason && (
        <p id={reasonId} className={styles.reason}>
          {reason}
        </p>
      )}
    </article>
  );
}

export function Day5Decisions({
  state,
  dispatch,
  onRelease,
}: DecisionsProps & { onRelease: () => void }) {
  const preflight = usePreflightResult({ state, dispatch });
  const left = hoursLeft(state);
  const [confirmation, setConfirmation] = useState(false);
  const releaseButton = useRef<HTMLButtonElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);
  const [unexpectedAccepted, setUnexpectedAccepted] = useState<{
    planKey: string;
    keys: string[];
  }>();
  const findings = preflight.result?.findings;
  const localAccepted =
    unexpectedAccepted?.planKey === preflight.planKey
      ? unexpectedAccepted.keys
      : [];
  const isAccepted = (finding: PreflightFinding) =>
    finding.detection === 'unexpected'
      ? localAccepted.includes(finding.key)
      : state.accepted.includes(finding.key);
  const unresolved = findings
    ? findings.filter((finding) => !isAccepted(finding)).length
    : predictedFindings(state).filter(({ status }) => status === 'open').length;

  const isConfirming = confirmation && unresolved > 0;
  useEffect(() => {
    if (isConfirming) confirmButton.current?.focus();
    else if (wasConfirming.current) releaseButton.current?.focus();
    wasConfirming.current = isConfirming;
  }, [isConfirming]);

  function release() {
    if (unresolved > 0) setConfirmation(true);
    else onRelease();
  }

  function accept(finding: PreflightFinding) {
    if (finding.detection === 'unexpected') {
      setUnexpectedAccepted({
        planKey: preflight.planKey,
        keys: [...localAccepted, finding.key],
      });
    } else {
      dispatch({ type: 'ACCEPT_FINDING', key: finding.key });
    }
  }

  return (
    <div className={styles.group}>
      <div className={styles.actions}>
        <button
          type="button"
          className="button button-secondary"
          disabled={preflight.pending}
          onClick={preflight.run}
        >
          {findings ? copy.rerun : copy.run}
        </button>
        {preflight.pending && <p role="status">{copy.running}</p>}
      </div>
      {preflight.result?.findings === null && (
        <p className={styles.reason} role="status">
          {copy.failed}
        </p>
      )}
      {findings && (
        <section className={styles.group} aria-labelledby="preflight-results">
          <h2 id="preflight-results">{copy.resultHeading}</h2>
          <ul className={styles.checks}>
            {CHECK_IDS.map((check, index) => {
              const rows = findings.filter(
                (finding) => finding.check === check,
              );
              return (
                <li
                  className={styles.check}
                  key={check}
                  style={{ animationDelay: index * 75 + 'ms' }}
                >
                  <h3>{copy.check[check]}</h3>
                  {rows.length === 0 ? (
                    <p className={styles.checked}>{copy.checked}</p>
                  ) : (
                    rows.map((finding) => (
                      <FindingRow
                        key={finding.key}
                        finding={finding}
                        left={left}
                        accepted={isAccepted(finding)}
                        dispatch={dispatch}
                        accept={() => accept(finding)}
                      />
                    ))
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className={styles.muted}>{copy.laterCostsMore}</p>
      {isConfirming ? (
        <div className={styles.card}>
          <p role="status">{copy.confirm(unresolved)}</p>
          <div className={styles.actions}>
            <button
              type="button"
              className="button"
              ref={confirmButton}
              onClick={onRelease}
            >
              {copy.confirmShip}
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setConfirmation(false)}
            >
              {copy.return}
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.actions}>
          <button
            type="button"
            className="button"
            ref={releaseButton}
            onClick={release}
          >
            {COPY.ship}
          </button>
        </div>
      )}
    </div>
  );
}
