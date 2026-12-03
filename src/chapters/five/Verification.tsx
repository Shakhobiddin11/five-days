import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Provenance } from '../../components/Provenance';
import { COPY } from '../../content/copy.ru';
import { decisionCopy as copy } from '../../content/decisionsCopy.ru';
import { FEATURE_BY_ID, LAYER_BY_ID } from '../../content/scenario.ru';
import type { Action } from '../../engine/actions';
import { reducer } from '../../engine/reducer';
import {
  activeDefects,
  hoursLeft,
  predictedFindings,
  previewState,
} from '../../engine/selectors';
import {
  CHECK_IDS,
  DOM_CHECK_IDS,
  type CheckId,
  type RunState,
} from '../../engine/types';
import { budgetReason } from '../../journey/FlawHunt';
import styles from '../../journey/Days345.module.css';
import type { PreflightFinding } from '../../qa/runPreflight';
import { ChapterLayout, Reveal, Situation } from '../kit';
import parts from '../parts.module.css';
import { fiveStory } from '../story/five.ru';
import type { ChapterProps } from '../types';
import { InspectionProof } from './InspectionProof';
import type { TaggedMeasuredFinding } from './inspectionTargets';
import proofStyles from './Verification.module.css';
import { VerificationStage, type InspectionPass } from './VerificationStage';

const { control } = fiveStory;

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

function usePreflightResult({ state, dispatch }: ChapterProps) {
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
    void import('../../qa/runPreflight')
      .then(({ runPreflight }) =>
        runPreflight(state, { signal: controller.signal }),
      )
      .then(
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
  onInspect,
}: {
  finding: PreflightFinding;
  left: number;
  accepted: boolean;
  accept: () => void;
  onFix: (action: Action, finding: PreflightFinding) => void;
  onInspect: (
    finding: TaggedMeasuredFinding,
    trigger: HTMLButtonElement,
  ) => void;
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
      finding,
    );
  }

  return (
    <article
      className={styles.finding}
      data-finding-key={finding.key}
      data-finding-detection={finding.detection}
      data-finding-state={accepted ? 'accepted' : 'open'}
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
        {finding.detection === 'dom' && (
          <button
            type="button"
            className="button button-secondary"
            aria-haspopup="dialog"
            onClick={(event) => onInspect(finding, event.currentTarget)}
          >
            Показать в макете
          </button>
        )}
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
          <span
            className={proofStyles.accepted}
            ref={acceptedLabel}
            tabIndex={-1}
          >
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

export function ChapterFive({ state, dispatch, onRelease }: ChapterProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const preflight = usePreflightResult({ state, dispatch });
  const left = hoursLeft(state);
  const [inspection, setInspection] = useState<{
    key: string;
    trigger: HTMLButtonElement;
  } | null>(null);
  const [lastFix, setLastFix] = useState<{
    finding: PreflightFinding;
    plan: string;
  }>();
  const [stageFocus, setStageFocus] = useState<string>();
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
  const currentFix =
    lastFix?.plan === measurementKey(state) ? lastFix.finding : undefined;
  const resolvedFix =
    findings &&
    currentFix &&
    !findings.some(
      ({ key, check, detection }) =>
        key === currentFix.key ||
        (detection === 'unexpected' && check === currentFix.check),
    )
      ? currentFix
      : undefined;
  const inspectedFinding =
    inspection &&
    findings?.find(
      (finding): finding is TaggedMeasuredFinding =>
        finding.detection === 'dom' && finding.key === inspection.key,
    );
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
  const phase: InspectionPass = preflight.pending
    ? 'scanning'
    : findings
      ? 'recorded'
      : preflight.result?.findings === null
        ? 'failed'
        : 'ready';
  const rechecking =
    preflight.pending && Boolean(currentFix || state.preflightRun);
  const measuredFindings = (findings ?? [])
    .filter(
      (finding): finding is TaggedMeasuredFinding =>
        finding.detection === 'dom',
    )
    .map((finding) => ({
      finding,
      status: isAccepted(finding) ? ('accepted' as const) : ('open' as const),
    }));
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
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
    else ship();
  }

  function ship() {
    if (onRelease) onRelease(findings);
    else dispatch({ type: 'RELEASE' });
  }

  function accept(finding: PreflightFinding) {
    if (finding.detection === 'unexpected') {
      setUnexpectedAccepted({
        snapshotId: preflight.snapshotId,
        keys: [...localAccepted, finding.key],
      });
    } else {
      if (finding.detection === 'dom') setStageFocus(finding.key);
      dispatch({ type: 'ACCEPT_FINDING', key: finding.key });
    }
  }

  function fix(action: Action, finding: PreflightFinding) {
    const updated = reducer(state, action);
    if (updated === state) return;
    focusResults.current = true;
    setInspection(null);
    setLastFix({ finding, plan: measurementKey(updated) });
    setStageFocus(finding.key);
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

  const story = (
    <div className={styles.group}>
      <h1 tabIndex={-1} ref={heading} className={parts.h1}>
        Можно ли выпускать?
      </h1>
      <Situation {...fiveStory.situation} />
      <section
        className={proofStyles.inspectionIntro}
        aria-labelledby="inspection-intro-title"
        data-inspection-pass={phase}
      >
        <h2 id="inspection-intro-title">{control.introTitle}</h2>
        <p>{control.intro}</p>
        <div className={styles.actions}>
          <button
            type="button"
            className={findings ? 'button button-secondary' : 'button'}
            disabled={preflight.pending}
            onClick={() => {
              focusResults.current = true;
              setInspection(null);
              setLastFix(undefined);
              setStageFocus(undefined);
              preflight.run();
            }}
          >
            {findings ? copy.rerun : copy.run}
          </button>
          {preflight.pending && (
            <p
              ref={progressLabel}
              tabIndex={-1}
              role="status"
              data-inspection-progress={rechecking ? 'rechecking' : 'checking'}
            >
              {currentFix
                ? control.recheckingFix(currentFix.title)
                : rechecking
                  ? control.rechecking
                  : copy.running}
            </p>
          )}
        </div>
        <ul className={proofStyles.scanStrip} aria-label="Что проверит браузер">
          <li>Ширина</li>
          <li>Читаемость</li>
          <li>Нажатия</li>
          <li>Изображения</li>
          <li>Названия кнопок</li>
        </ul>
      </section>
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
          {resolvedFix && (
            <p
              className={proofStyles.resolved}
              data-resolved-finding={resolvedFix.key}
              role="status"
            >
              <Provenance
                kind={resolvedFix.detection === 'rule' ? 'model' : 'measured'}
              />
              <span>
                <strong>{control.resolved}</strong> {resolvedFix.title}.
              </span>
            </p>
          )}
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
                              onInspect={(measured, trigger) => {
                                setStageFocus(measured.key);
                                setInspection({ key: measured.key, trigger });
                              }}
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
      {findings && (
        <Reveal
          {...fiveStory.proof}
          verdict={copy.resultStatus(unresolved, acceptedTotal)}
        />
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
              onClick={ship}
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
      <InspectionProof
        finding={inspectedFinding ?? null}
        state={state}
        trigger={inspection?.trigger}
        onClose={() => setInspection(null)}
      />
    </div>
  );

  return (
    <ChapterLayout
      kicker="Глава 5 из 5 · Выпуск"
      story={story}
      product={
        <VerificationStage
          preview={previewState(state, device)}
          phase={phase}
          findings={measuredFindings}
          repaired={resolvedFix?.detection === 'dom' ? resolvedFix : undefined}
          recheckingFinding={
            rechecking && currentFix?.detection === 'dom'
              ? currentFix
              : undefined
          }
          focusKey={stageFocus}
          rechecking={rechecking}
          onDeviceChange={setDevice}
        />
      }
    />
  );
}
