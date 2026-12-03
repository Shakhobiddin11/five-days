import { useEffect, useRef, useState, type Dispatch } from 'react';
import { Provenance } from '../components/Provenance';
import { COPY } from '../content/copy.ru';
import { decisionCopy as copy, layerBefore } from '../content/decisionsCopy.ru';
import {
  FEATURES,
  FEATURE_BY_ID,
  LAYERS,
  LAYER_BY_ID,
} from '../content/scenario.ru';
import type { Action } from '../engine/actions';
import { reducer } from '../engine/reducer';
import {
  activeDefects,
  executorFor,
  hoursBreakdown,
  hoursLeft,
  needsFeaturedReview,
  predictedFindings,
} from '../engine/selectors';
import {
  CHECK_IDS,
  DOM_CHECK_IDS,
  type CheckId,
  type RunState,
} from '../engine/types';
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

  return (
    <div className={styles.group}>
      <FlawHunt state={state} dispatch={dispatch} />
      <section className={styles.group} aria-labelledby="review-list-title">
        <h2 id="review-list-title">{copy.reviewSection}</h2>
        {reviewable.length > 0 && <p>{copy.reviewGuide}</p>}
        {reviewable.length === 0 && <p>{copy.noReview}</p>}
        {reviewable.map(({ id, title, aiTool, aiFailure }) => {
          const reviewed = state.reviewed.includes(id);
          const reason = reviewed
            ? ''
            : budgetReason(aiFailure.reviewHours, left);
          const reasonId = 'review-budget-' + id;
          return (
            <article key={id} className={styles.card} data-reviewed={reviewed}>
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
                  onChange={() =>
                    dispatch({ type: 'TOGGLE_REVIEW', feature: id })
                  }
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

export function Day4Decisions({ state, dispatch }: DecisionsProps) {
  const [feedback, setFeedback] = useState('');
  const left = hoursLeft(state);
  const blocked = LAYERS.some(
    ({ id, hours }) =>
      !state.layers.includes(id) && Boolean(budgetReason(hours, left)),
  );
  return (
    <div className={styles.group}>
      <div className={styles.card}>
        <div className={styles.row}>
          <p>
            <strong>Доступно {copy.hours(Math.max(0, left))}</strong> · на
            качество {copy.hours(hoursBreakdown(state).layers)}
          </p>
          <Provenance kind="model" />
        </div>
        <p className={styles.feedback} role="status">
          {feedback}
        </p>
      </div>
      {LAYERS.map(({ id, title, summary, hours }) => {
        const enabled = state.layers.includes(id);
        const reason = enabled ? '' : budgetReason(hours, left);
        const reasonId = 'layer-budget-' + id;
        return (
          <article
            key={id}
            className={styles.card}
            data-layer-choice={
              enabled ? 'enabled' : reason ? 'unavailable' : 'available'
            }
          >
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={enabled}
                disabled={!!reason}
                aria-describedby={reason ? reasonId : undefined}
                onChange={() => {
                  dispatch({ type: 'TOGGLE_LAYER', layer: id });
                  setFeedback(
                    enabled
                      ? `Слой «${title}» выключен. Освободилось ${copy.hours(hours)}.`
                      : `Слой «${title}» включён. Остаток: ${copy.hours(left)} → ${copy.hours(left - hours)}.`,
                  );
                }}
              />
              <span className={styles.toggleIndicator} aria-hidden="true" />
              {title} · +{copy.hours(hours)}
            </label>
            <div className={styles.layerEffect}>
              <p data-current={!enabled}>
                <strong>{enabled ? 'Если снять' : 'Сейчас без слоя'}</strong>
                {layerBefore[id]}
              </p>
              <p data-current={enabled}>
                <strong>{enabled ? 'Сейчас со слоем' : 'Если включить'}</strong>
                {summary}
              </p>
            </div>
            {reason && (
              <p id={reasonId} className={styles.reason}>
                {reason}
              </p>
            )}
          </article>
        );
      })}
      {blocked && (
        <div className={styles.card}>
          <p>
            Освободите часы, сняв выбранный слой, или пересмотрите назначения и
            объём релиза.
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

type MeasurementRequest = {
  planKey: string;
  attempt: number;
};

type Measurement = MeasurementRequest & {
  findings: PreflightFinding[] | null;
};

function measurementKey(state: RunState) {
  return JSON.stringify([
    state.kept,
    state.executors,
    state.reviewed,
    state.featuredReview,
    state.layers,
    state.fixedDefects,
  ]);
}

function usePreflightResult({ state, dispatch }: DecisionsProps) {
  const planKey = measurementKey(state);
  const checked = state.preflightRun;
  const [snapshot, setSnapshot] = useState({ planKey, checked, id: 0 });
  const [request, setRequest] = useState<MeasurementRequest>();
  const [measurement, setMeasurement] = useState<Measurement>();

  if (snapshot.planKey !== planKey || snapshot.checked !== checked) {
    const changedPlan = snapshot.planKey !== planKey;
    const discardMeasurement = changedPlan || !checked;
    setSnapshot({
      planKey,
      checked,
      id: snapshot.id + (discardMeasurement ? 1 : 0),
    });
    if (discardMeasurement) {
      setMeasurement(undefined);
      // An explicit fix already requested measurements for its replacement plan.
      if (!changedPlan || request?.planKey !== planKey) setRequest(undefined);
    }
  }

  const currentRequest = request?.planKey === planKey ? request : undefined;
  const attempt = currentRequest?.attempt ?? 0;
  const result =
    measurement?.planKey === planKey && measurement.attempt === attempt
      ? measurement
      : undefined;
  const pending = (Boolean(currentRequest) || checked) && !result;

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
    snapshotId: snapshot.id,
    pending,
    run: (target: RunState = state) =>
      setRequest((previous) => ({
        planKey: measurementKey(target),
        attempt: (previous?.attempt ?? 0) + 1,
      })),
  };
}

function FindingRow({
  finding,
  left,
  accepted,
  accept,
  onFix,
}: {
  finding: PreflightFinding;
  left: number;
  accepted: boolean;
  accept: () => void;
  onFix: (action: Action) => void;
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
  const acceptedLabel = useRef<HTMLSpanElement>(null);
  const focusAccepted = useRef(false);

  useEffect(() => {
    if (!accepted || !focusAccepted.current) return;
    acceptedLabel.current?.focus();
    focusAccepted.current = false;
  }, [accepted]);

  function fix() {
    if (!source) return;
    onFix(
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
        <Provenance
          kind={measured ? 'measured' : 'model'}
          label={measured ? copy.measured : copy.modelRule}
        />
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
          <span className={styles.muted} ref={acceptedLabel} tabIndex={-1}>
            {copy.accepted}
          </span>
        ) : (
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              focusAccepted.current = true;
              accept();
            }}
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

const CHECK_GROUPS: readonly {
  id: 'measured' | 'model';
  title: string;
  guide: string;
  label: string;
  checks: readonly CheckId[];
}[] = [
  {
    id: 'measured',
    title: copy.measuredTitle,
    guide: copy.measuredGuide,
    label: copy.measured,
    checks: DOM_CHECK_IDS,
  },
  {
    id: 'model',
    title: copy.modelTitle,
    guide: copy.modelGuide,
    label: copy.modelRule,
    checks: CHECK_IDS.filter(
      (check) => !DOM_CHECK_IDS.some((id) => id === check),
    ),
  },
];

export function Day5Decisions({
  state,
  dispatch,
  onRelease,
}: DecisionsProps & {
  onRelease: (findings?: readonly PreflightFinding[]) => void;
}) {
  const preflight = usePreflightResult({ state, dispatch });
  const left = hoursLeft(state);
  const [confirmation, setConfirmation] = useState(false);
  const releaseButton = useRef<HTMLButtonElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const progressLabel = useRef<HTMLParagraphElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const errorLabel = useRef<HTMLParagraphElement>(null);
  const focusResults = useRef(false);
  const wasConfirming = useRef(false);
  const [unexpectedAccepted, setUnexpectedAccepted] = useState<{
    snapshotId: number;
    keys: string[];
  }>();
  const findings = preflight.result?.findings ?? undefined;
  const localAccepted =
    unexpectedAccepted?.snapshotId === preflight.snapshotId
      ? unexpectedAccepted.keys
      : [];
  const isAccepted = (finding: PreflightFinding) =>
    finding.detection === 'unexpected'
      ? localAccepted.includes(finding.key)
      : state.accepted.includes(finding.key);
  const forecast = predictedFindings(state);
  const unresolved = findings
    ? findings.filter((finding) => !isAccepted(finding)).length
    : forecast.filter(({ status }) => status === 'open').length;
  const findingTotal = findings?.length ?? forecast.length;
  const acceptedTotal = findingTotal - unresolved;
  const measuredTotal =
    findings?.filter(({ detection }) => detection !== 'rule').length ?? 0;
  const fixesOutOfBudget = findings?.some(
    (finding) =>
      finding.detection !== 'unexpected' &&
      !isAccepted(finding) &&
      Boolean(budgetReason(finding.fixHours, left)),
  );

  const isConfirming = confirmation && unresolved > 0;
  useEffect(() => {
    if (isConfirming) confirmButton.current?.focus();
    else if (wasConfirming.current) releaseButton.current?.focus();
    wasConfirming.current = isConfirming;
  }, [isConfirming]);

  useEffect(() => {
    if (!focusResults.current) return;
    if (preflight.pending) {
      progressLabel.current?.focus();
    } else if (preflight.result) {
      (resultHeading.current ?? errorLabel.current)?.focus();
      focusResults.current = false;
    }
  }, [preflight.pending, preflight.result]);

  function release() {
    if (unresolved > 0) setConfirmation(true);
    else onRelease(findings);
  }

  function accept(finding: PreflightFinding) {
    if (finding.detection === 'unexpected') {
      setUnexpectedAccepted({
        snapshotId: preflight.snapshotId,
        keys: [...localAccepted, finding.key],
      });
    } else {
      dispatch({ type: 'ACCEPT_FINDING', key: finding.key });
    }
  }

  function fix(action: Action) {
    const updated = reducer(state, action);
    if (updated === state) return;
    focusResults.current = true;
    preflight.run(updated);
    dispatch(action);
  }

  const summary = (
    <div
      className={styles.releaseReport}
      role="group"
      aria-label={findings ? copy.report : copy.forecastTitle}
    >
      {findings ? (
        <dl className={styles.findingMetrics}>
          <div>
            <dt>{copy.totalLabel}</dt>
            <dd>{findingTotal}</dd>
          </div>
          <div>
            <dt>{copy.measuredCountLabel}</dt>
            <dd>{measuredTotal}</dd>
          </div>
          <div>
            <dt>{copy.ruleCountLabel}</dt>
            <dd>{findingTotal - measuredTotal}</dd>
          </div>
        </dl>
      ) : (
        <div className={styles.row}>
          <p>
            <strong>
              {copy.forecastCountLabel} · {findingTotal}
            </strong>
          </p>
          <Provenance kind="model" />
        </div>
      )}
      <dl className={styles.findingStatuses}>
        <div>
          <dt>
            {findings ? copy.openCountLabel : 'Открытые риски по прогнозу'}
          </dt>
          <dd>{unresolved}</dd>
        </div>
        <div>
          <dt>{copy.acceptedCountLabel}</dt>
          <dd>{acceptedTotal}</dd>
        </div>
      </dl>
      <p className={styles.muted}>
        <strong>
          {copy.defectsCountLabel} · {activeDefects(state).length}.
        </strong>{' '}
        {copy.countsGuide}
      </p>
      <p id="release-summary">
        {findings
          ? copy.resultStatus(unresolved, acceptedTotal)
          : state.preflightRun
            ? copy.restoredCheck
            : copy.unchecked}
      </p>
    </div>
  );

  return (
    <div className={styles.group}>
      <div className={styles.card}>
        <p>Пять замеров интерфейса и семь правил модели. {copy.recheck}</p>
        <div className={styles.actions}>
          <button
            type="button"
            className="button button-secondary"
            disabled={preflight.pending}
            onClick={() => {
              focusResults.current = true;
              preflight.run();
            }}
          >
            {findings ? copy.rerun : copy.run}
          </button>
          {preflight.pending && (
            <p ref={progressLabel} tabIndex={-1} role="status">
              {copy.running}
            </p>
          )}
        </div>
      </div>
      {preflight.result?.findings === null && (
        <p
          className={styles.reason}
          ref={errorLabel}
          tabIndex={-1}
          role="status"
        >
          {copy.failed}
        </p>
      )}
      {!findings && summary}
      {findings && (
        <section className={styles.group} aria-labelledby="preflight-results">
          <h2 id="preflight-results" ref={resultHeading} tabIndex={-1}>
            {copy.resultHeading}
          </h2>
          {summary}
          {CHECK_GROUPS.map(({ id, title, guide, label, checks }) => (
            <section
              className={styles.checkGroup}
              key={id}
              aria-labelledby={`preflight-${id}`}
            >
              <h3 id={`preflight-${id}`}>{title}</h3>
              <p>{guide}</p>
              <ul className={styles.checks}>
                {checks.map((check, index) => {
                  const rows = findings.filter(
                    (finding) => finding.check === check,
                  );
                  return (
                    <li
                      className={styles.check}
                      key={check}
                      style={{ animationDelay: index * 60 + 'ms' }}
                    >
                      {rows.length === 0 ? (
                        <div className={styles.row}>
                          <h4>{copy.check[check]}</h4>
                          <div className={styles.row}>
                            <span className={styles.checked}>
                              {copy.checked}
                            </span>
                            <Provenance kind={id} label={label} />
                          </div>
                        </div>
                      ) : (
                        <>
                          <h4>{copy.check[check]}</h4>
                          {rows.map((finding) => (
                            <FindingRow
                              key={finding.key}
                              finding={finding}
                              left={left}
                              accepted={isAccepted(finding)}
                              accept={() => accept(finding)}
                              onFix={fix}
                            />
                          ))}
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </section>
      )}
      {fixesOutOfBudget && (
        <div className={styles.card}>
          <p>
            На некоторые исправления не хватает часов. Вы можете пересмотреть
            слои качества или принять риск.
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'day4' })}
            >
              Вернуться к слоям качества
            </button>
          </div>
        </div>
      )}
      {isConfirming ? (
        <div className={styles.card}>
          <p role="status">
            {findings
              ? copy.confirm(unresolved)
              : copy.confirmUnchecked(unresolved)}
          </p>
          <div className={styles.actions}>
            <button
              type="button"
              className="button"
              ref={confirmButton}
              onClick={() => onRelease(findings)}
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
            aria-describedby="release-summary"
            onClick={release}
          >
            {COPY.ship}
          </button>
        </div>
      )}
    </div>
  );
}
