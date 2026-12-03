import { useEffect, useId, useRef, useState, type Dispatch } from 'react';
import { Provenance } from '../components/Provenance';
import { decisionCopy as copy } from '../content/decisionsCopy.ru';
import { EVIDENCE } from '../content/evidence';
import {
  FEATURED_CASE,
  FEATURED_CASE_SIMULATION_NOTE,
} from '../content/featuredCase.ru';
import { FEATURE_BY_ID } from '../content/scenario.ru';
import type { Action } from '../engine/actions';
import { hoursLeft, needsFeaturedReview } from '../engine/selectors';
import type { FeaturedCase, RunState } from '../engine/types';
import { ACTOR_LABEL, formatMinutes, NO_DATA, WF } from '../workflow/copy.ru';
import styles from './Days345.module.css';

type Hotspot = NonNullable<FeaturedCase['hotspots']>[number];

export function budgetReason(hours: number, left: number) {
  return hours > left
    ? copy.lowBudget(copy.hours(hours), copy.hours(Math.max(0, left)))
    : '';
}

function CodeLines({
  featured,
  choose,
  hinted = false,
}: {
  featured: FeaturedCase;
  choose?: (spot: Hotspot) => void;
  hinted?: boolean;
}) {
  const codeId = useId();
  if (!featured.code) return null;
  return (
    <ol className={styles.code} aria-label={copy.codeLabel}>
      {featured.code.text.split('\n').map((line, index) => {
        const number = index + 1;
        const lineId = `${codeId}-${number}`;
        const spot = featured.hotspots?.find(
          ({ lines }) => lines && lines.from <= number && lines.to >= number,
        );
        const highlighted = hinted && spot?.correct;
        const text = (
          <>
            <span aria-hidden="true">{number}</span>
            <code id={lineId}>{line || ' '}</code>
          </>
        );
        return (
          <li key={number}>
            {choose && spot ? (
              <button
                type="button"
                aria-label={copy.codeLine(number)}
                aria-describedby={highlighted ? `${lineId} hunt-hint` : lineId}
                className={styles.codeLine}
                data-hint={highlighted || undefined}
                tabIndex={spot.lines?.from === number ? undefined : -1}
                onClick={() => choose(spot)}
              >
                {text}
                <span className={styles.codeTarget} aria-hidden="true">
                  {copy.codeTarget}
                </span>
              </button>
            ) : (
              <div className={styles.codeLine}>{text}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function ScreenshotCase({
  featured,
  choose,
  hinted,
  enlarge,
}: {
  featured: FeaturedCase;
  choose?: (spot: Hotspot) => void;
  hinted: boolean;
  enlarge?: () => void;
}) {
  const { screenshot } = featured;
  if (!screenshot) return null;
  const rect = featured.hotspots?.find(({ correct }) => correct)?.rect;
  const quadrant = rect && {
    left: rect.x + rect.w / 2 < 50,
    top: rect.y + rect.h / 2 < 50,
  };
  const image = (
    <img
      src={screenshot.src}
      alt={screenshot.alt}
      width={screenshot.width}
      height={screenshot.height}
    />
  );
  return (
    <>
      <div className={styles.visualCase}>
        {enlarge ? (
          <button
            type="button"
            className={styles.imageTrigger}
            aria-haspopup="dialog"
            aria-label={copy.enlargeScreenshot(screenshot.alt)}
            onClick={enlarge}
          >
            {image}
          </button>
        ) : (
          image
        )}
        {choose &&
          featured.hotspots?.map((spot) => {
            if (!spot.rect) return null;
            const { x, y, w, h } = spot.rect;
            return (
              <button
                key={spot.id}
                type="button"
                aria-label={spot.label}
                className={styles.hotspot}
                style={{
                  left: x + '%',
                  top: y + '%',
                  width: w + '%',
                  height: h + '%',
                }}
                onClick={() => choose(spot)}
              />
            );
          })}
        {choose && hinted && quadrant && (
          <div
            aria-hidden="true"
            className={styles.quadrant}
            style={{
              left: quadrant.left ? '0%' : '50%',
              top: quadrant.top ? '0%' : '50%',
            }}
          />
        )}
      </div>
      {choose && hinted && quadrant && (
        <p className={styles.muted} role="status">
          {copy.hintQuadrant(quadrant.left, quadrant.top)}
        </p>
      )}
    </>
  );
}

function VisualCase({
  featured,
  choose,
  hinted,
  feedback,
  toggleHint,
}: {
  featured: FeaturedCase;
  choose?: (spot: Hotspot) => void;
  hinted: boolean;
  feedback: string;
  toggleHint?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  if (!featured.screenshot) return null;

  const chooseEnlarged = choose
    ? (spot: Hotspot) => {
        if (spot.correct) dialog.current?.close();
        choose(spot);
      }
    : undefined;

  return (
    <>
      <ScreenshotCase
        featured={featured}
        choose={choose}
        hinted={hinted}
        enlarge={() => dialog.current?.showModal()}
      />
      <dialog
        ref={dialog}
        className={styles.imageDialog}
        aria-labelledby="hunt-image-title"
      >
        <div className={styles.group}>
          <div className={styles.row}>
            <h2 id="hunt-image-title">{copy.enlargedScreenshot}</h2>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => dialog.current?.close()}
            >
              {copy.closeScreenshot}
            </button>
          </div>
          <ScreenshotCase
            featured={featured}
            choose={chooseEnlarged}
            hinted={hinted}
          />
          <p className={styles.feedback} role="status">
            {choose && feedback}
          </p>
          {toggleHint && (
            <div className={styles.actions}>
              <button
                type="button"
                className="button button-secondary"
                aria-pressed={hinted}
                onClick={toggleHint}
              >
                {copy.hint}
              </button>
            </div>
          )}
        </div>
      </dialog>
      {featured.code && (
        <details>
          <summary>{copy.showCode}</summary>
          <CodeLines featured={featured} />
        </details>
      )}
    </>
  );
}

function Receipt({ featured }: { featured: FeaturedCase }) {
  const notes: [string, string][] = [
    [copy.prompt, featured.promptExcerpt],
    [copy.result, featured.whatAiDid],
    [copy.impact, featured.whyProblem],
    [copy.fix, featured.howFixed],
  ];

  if (featured.provenance === 'real') {
    const session = EVIDENCE?.sessions.find(
      ({ id }) => id === featured.evidenceId,
    );
    const duration = session?.durationMin;
    const tokens = session?.tokens;
    const tokenSummary =
      tokens?.source === 'tool-reported'
        ? [
            [WF.tokenInput, tokens.input],
            [WF.tokenOutput, tokens.output],
            [WF.tokenTotal, tokens.total],
          ]
            .map(([label, count]) => `${label} ${count ?? NO_DATA}`)
            .join(' · ')
        : NO_DATA;
    notes.push(
      [WF.receiptSession, featured.evidenceId ?? NO_DATA],
      [copy.receiptActor, session ? ACTOR_LABEL[session.actor] : NO_DATA],
      [WF.model, session?.model ?? NO_DATA],
      [
        WF.field.duration,
        typeof duration === 'number'
          ? formatMinutes(duration) +
            (session?.estimated ? ` (${WF.estimatedMark})` : '')
          : NO_DATA,
      ],
      [WF.field.tokens, tokenSummary],
    );
  }

  return (
    <div className={styles.receipt}>
      <dl aria-label={copy.receiptDetails}>
        {notes
          .filter(([, text]) => text)
          .map(([label, text]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
      </dl>
      {featured.provenance === 'real' && featured.commitUrl && (
        <a className="button button-secondary" href={featured.commitUrl}>
          {copy.commit}
        </a>
      )}
    </div>
  );
}

export function FlawHunt({
  state,
  dispatch,
}: {
  state: RunState;
  dispatch: Dispatch<Action>;
}) {
  const [feedback, setFeedback] = useState('');
  const [hinted, setHinted] = useState(false);
  const result = useRef<HTMLParagraphElement>(null);
  const focusResult = useRef(false);
  const featured = FEATURED_CASE;
  const real = featured.provenance === 'real';
  const review = needsFeaturedReview(state);
  const found = review && state.featuredReview === 'found';
  const reviewHours = FEATURE_BY_ID.journey.aiFailure.reviewHours;
  const reason = budgetReason(reviewHours, hoursLeft(state));
  const canChoose = review && !found && !reason;

  useEffect(() => {
    if (!focusResult.current) return;
    result.current?.focus();
    focusResult.current = false;
  }, [state.featuredReview]);

  const choose = canChoose
    ? (spot: Hotspot) => {
        if (spot.correct) {
          focusResult.current = true;
          dispatch({ type: 'SET_FEATURED_REVIEW', result: 'found' });
        } else {
          setFeedback(spot.explanation);
        }
      }
    : undefined;
  const toggleHint = canChoose
    ? () => setHinted((visible) => !visible)
    : undefined;
  const showReceipt = !review || !!reason || state.featuredReview === 'skipped';

  return (
    <section className={styles.featured} aria-labelledby="hunt-title">
      <div className={styles.row}>
        <h2 id="hunt-title">{copy.featured}</h2>
        <Provenance kind={real ? 'real' : 'model'} />
      </div>
      {featured.kind === 'reviewLog' ? (
        <>
          <p>{real ? copy.reviewLog : copy.modelReviewLog}</p>
          <Receipt featured={featured} />
        </>
      ) : (
        <>
          {!real && <p className={styles.muted}>{copy.placeholder}</p>}
          {!review && <p>{real ? copy.noEffect : copy.modelNoEffect}</p>}
          {canChoose && (
            <p>
              {real && featured.kind === 'code'
                ? copy.playInstruction
                : copy.modelInstruction}{' '}
              Ревью стоит {copy.hours(reviewHours)}.
            </p>
          )}
          {toggleHint && (
            <div className={styles.actions}>
              <button
                type="button"
                className="button button-secondary"
                aria-pressed={hinted}
                onClick={toggleHint}
              >
                {copy.hint}
              </button>
            </div>
          )}
          {canChoose && hinted && featured.kind === 'code' && (
            <p id="hunt-hint" className={styles.muted} role="status">
              {real ? copy.hintRegion : 'Подходящая строка выделена.'}
            </p>
          )}
          {(found || state.featuredReview === 'skipped') && review && (
            <p
              className={styles.huntResult}
              ref={result}
              role="status"
              tabIndex={-1}
            >
              {found
                ? `${copy.reviewFound} На проверку выделено ${copy.hours(reviewHours)}.`
                : copy.reviewSkipped}
            </p>
          )}
          {featured.kind === 'visual' ? (
            <VisualCase
              featured={featured}
              choose={choose}
              hinted={hinted}
              feedback={feedback}
              toggleHint={toggleHint}
            />
          ) : (
            <CodeLines featured={featured} choose={choose} hinted={hinted} />
          )}
          {found ? (
            <Receipt featured={featured} />
          ) : (
            <>
              {review && (
                <>
                  {reason && <p className={styles.reason}>{reason}</p>}
                  <p className={styles.feedback} role="status">
                    {feedback}
                  </p>
                  <div className={styles.actions}>
                    {state.featuredReview !== 'skipped' && (
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => {
                          focusResult.current = true;
                          setFeedback('');
                          dispatch({
                            type: 'SET_FEATURED_REVIEW',
                            result: 'skipped',
                          });
                        }}
                      >
                        {copy.skipReview}
                      </button>
                    )}
                  </div>
                </>
              )}
              {showReceipt && (
                <details>
                  <summary>{copy.reveal}</summary>
                  <Receipt featured={featured} />
                </details>
              )}
            </>
          )}
        </>
      )}
      {real && FEATURED_CASE_SIMULATION_NOTE && (
        <aside
          className={styles.simulationNote}
          aria-label="Последствия в симуляции"
        >
          <Provenance kind="model" />
          <p>
            В симуляции риск проявляется у сценария, собранного с AI.{' '}
            {FEATURED_CASE_SIMULATION_NOTE}
          </p>
        </aside>
      )}
    </section>
  );
}
