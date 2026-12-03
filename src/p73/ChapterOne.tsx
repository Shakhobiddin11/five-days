import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
} from 'react';
import { Provenance } from '../components/Provenance';
import { evidenceSourceUrl } from '../content/evidence';
import {
  BUDGET_HOURS,
  FEATURE_BY_ID,
  FEATURES,
  MANDATORY_FEATURE_IDS,
} from '../content/scenario.ru';
import type { FeatureId, PreviewState } from '../engine/types';
import { h, HourRuler } from './HourRuler';
import { Stage } from './Stage';
import {
  BRIEF,
  CHAPTER_ONE,
  IDEAS,
  JOURNAL,
  NEXT,
  PROOF,
  REQUIREMENTS,
  RULER,
  TEMPTATIONS,
} from './story.ru';
import styles from './p73.module.css';

type Phase = 'title' | 'brief' | 'ideas' | 'proof';
type Entry = { id: number; text: string; optional: boolean };
type ChapterOneProps = {
  kept: readonly FeatureId[];
  restored?: boolean;
  onToggleFeature: (feature: FeatureId) => void;
  canAdvance: boolean;
  advanceReason?: string | null;
  continueHref: string;
  onContinue: () => void;
};

const SEEN = 'p73:chapter-1-title-seen';
const OPTIONAL = FEATURES.filter((f) => !f.mandatory).map((f) => f.id);
const ORDER = FEATURES.map((f) => f.id);
const nameOf = (id: FeatureId) =>
  REQUIREMENTS.find((r) => r.feature === id)?.becomes ??
  FEATURE_BY_ID[id].title;
const hoursOf = (ids: readonly FeatureId[]) =>
  ids.reduce((s, id) => s + FEATURE_BY_ID[id].hours.self, 0);

function seenTitle() {
  try {
    return localStorage.getItem(SEEN) === '1';
  } catch {
    return false;
  }
}

export function ChapterOne({
  kept,
  restored,
  onToggleFeature,
  canAdvance,
  advanceReason,
  continueHref,
  onContinue,
}: ChapterOneProps) {
  const [phase, setPhase] = useState<Phase>(() =>
    restored ? 'ideas' : seenTitle() ? 'brief' : 'title',
  );
  // The brief reveals mandatory features that the run already includes.
  const [briefFeatures, setBriefFeatures] = useState<FeatureId[]>(() =>
    restored ? [...MANDATORY_FEATURE_IDS] : [],
  );
  const [fresh, setFresh] = useState<FeatureId | null>(null);
  const [journal, setJournal] = useState<Entry[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [device, setDevice] = useState<PreviewState['device']>('phone');
  const [showMine, setShowMine] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const revealHeading = useRef<HTMLHeadingElement>(null);
  const product = useRef<HTMLDivElement>(null);
  const focusBriefNext = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    if (phase !== 'title') {
      try {
        localStorage.setItem(SEEN, '1');
      } catch {
        /* private mode: the title card simply shows again */
      }
    }
  }, [phase]);

  useEffect(() => {
    if (revealed) revealHeading.current?.focus();
  }, [revealed]);

  const ideas = kept.filter((id) => !FEATURE_BY_ID[id].mandatory);
  const plan = [...briefFeatures, ...ideas];
  const used = hoursOf(plan);
  const required = REQUIREMENTS.filter((r) => plan.includes(r.feature));
  const ordered = ORDER.filter((id) => plan.includes(id));

  function toggle(id: FeatureId) {
    const has = plan.includes(id);
    const f = FEATURE_BY_ID[id];
    if (f.mandatory) {
      setBriefFeatures((features) =>
        has ? features.filter((feature) => feature !== id) : [...features, id],
      );
    } else {
      onToggleFeature(id);
    }
    setFresh(has ? null : id);
    setJournal((j) => [
      {
        id: (j[0]?.id ?? 0) + 1,
        text: (has ? JOURNAL.removed : JOURNAL.added)(
          nameOf(id),
          h(f.hours.self),
        ),
        optional: !f.mandatory,
      },
      ...j,
    ]);
  }

  function addAllRequired() {
    const missing = MANDATORY_FEATURE_IDS.filter((id) => !plan.includes(id));
    focusBriefNext.current = true;
    setBriefFeatures([...briefFeatures, ...missing]);
    setFresh(missing.at(-1) ?? null);
    setJournal((j) => [
      ...missing
        .map((id, i) => ({
          id: (j[0]?.id ?? 0) + i + 1,
          text: JOURNAL.added(nameOf(id), h(FEATURE_BY_ID[id].hours.self)),
          optional: false,
        }))
        .reverse(),
      ...j,
    ]);
  }

  function continueToDayTwo(event: MouseEvent<HTMLAnchorElement>) {
    if (
      canAdvance &&
      (event.button !== 0 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey)
    ) {
      return;
    }
    event.preventDefault();
    if (canAdvance) onContinue();
  }

  if (phase === 'title') {
    return (
      <section className={styles.titleCard} aria-labelledby="p73-ch1">
        <p className={styles.mono}>{CHAPTER_ONE.kicker}</p>
        <h1
          id="p73-ch1"
          ref={heading}
          tabIndex={-1}
          className={styles.chapterTitle}
        >
          {CHAPTER_ONE.title}
        </h1>
        {CHAPTER_ONE.lines.map((line, i) => (
          <p key={line} className={styles.chapterLine} data-line={i}>
            {line}
          </p>
        ))}
        <button
          type="button"
          className={`button ${styles.titleCta}`}
          onClick={() => setPhase('brief')}
        >
          {CHAPTER_ONE.open}
        </button>
      </section>
    );
  }

  const allRequired = required.length === REQUIREMENTS.length;

  function showKeyboardFocus(event: FocusEvent<HTMLDivElement>) {
    const target = event.target;
    if (!target.matches(':focus-visible') || window.innerWidth >= 1024) return;
    window.requestAnimationFrame(() => {
      const panel = product.current;
      if (!panel || document.activeElement !== target) return;
      if (getComputedStyle(panel).position !== 'sticky') return;
      const obstruction = panel.getBoundingClientRect();
      const control = target.getBoundingClientRect();
      if (
        obstruction.bottom > control.top &&
        obstruction.top < control.bottom
      ) {
        window.scrollBy(0, control.top - obstruction.bottom - 8);
      }
    });
  }

  return (
    <div className={styles.chapter} data-phase={phase}>
      <div className={styles.narrative} onFocusCapture={showKeyboardFocus}>
        <p className={styles.mono}>
          {CHAPTER_ONE.kicker} · {CHAPTER_ONE.title}
        </p>

        {phase === 'brief' && (
          <section aria-labelledby="p73-brief">
            <h1
              id="p73-brief"
              ref={heading}
              tabIndex={-1}
              className={styles.h1}
            >
              {BRIEF.title}
            </h1>
            <p className={styles.explain}>{BRIEF.explain}</p>
            <ul className={styles.brief}>
              {REQUIREMENTS.map((r) => {
                const on = plan.includes(r.feature);
                return (
                  <li key={r.feature}>
                    <button
                      type="button"
                      className={styles.requirement}
                      aria-pressed={on}
                      onClick={() => toggle(r.feature)}
                    >
                      <span className={styles.reqSource}>
                        {r.source === 'mox' ? BRIEF.sourceMox : BRIEF.sourceOwn}
                      </span>
                      <span className={styles.reqAsk}>{r.ask}</span>
                      <span className={styles.reqBecomes}>
                        {on ? '✓ ' : '+ '}
                        {r.becomes} · {h(FEATURE_BY_ID[r.feature].hours.self)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {allRequired ? (
              <div className={styles.milestone} role="status">
                <p>{BRIEF.doneTitle(h(used), h(BUDGET_HOURS - used))}</p>
                <button
                  ref={(button) => {
                    if (!button || !focusBriefNext.current) return;
                    focusBriefNext.current = false;
                    button.focus({ preventScroll: true });
                    button.scrollIntoView({ block: 'end' });
                  }}
                  type="button"
                  className="button"
                  onClick={() => {
                    setFresh(null);
                    setPhase('ideas');
                  }}
                >
                  {BRIEF.next}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className={styles.linkButton}
                onClick={addAllRequired}
              >
                {BRIEF.addAll}
              </button>
            )}
          </section>
        )}

        {phase === 'ideas' && (
          <section aria-labelledby="p73-ideas">
            <h1
              id="p73-ideas"
              ref={heading}
              tabIndex={-1}
              className={styles.h1}
            >
              {IDEAS.title}
            </h1>
            <p className={styles.explain}>{IDEAS.explain}</p>
            <ul className={styles.ideas}>
              {OPTIONAL.map((id) => {
                const on = plan.includes(id);
                const f = FEATURE_BY_ID[id];
                return (
                  <li key={id}>
                    <button
                      type="button"
                      className={styles.idea}
                      aria-pressed={on}
                      onClick={() => toggle(id)}
                      data-idea={id}
                    >
                      <span className={styles.ideaGlyph} aria-hidden="true" />
                      <span className={styles.ideaHours}>
                        +{h(f.hours.self)}
                      </span>
                      <strong>{f.title}</strong>
                      <span className={styles.ideaText}>{TEMPTATIONS[id]}</span>
                      <span className={styles.ideaState}>
                        {on ? IDEAS.inPlan : IDEAS.outOfPlan}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className={styles.consequence} role="status">
              {used > BUDGET_HOURS
                ? PROOF.overflows(h(used), h(used - BUDGET_HOURS))
                : PROOF.fits(h(used))}
            </p>
            <button
              type="button"
              className="button"
              onClick={() => {
                setFresh(null);
                setPhase('proof');
              }}
            >
              {IDEAS.confirm}
            </button>
          </section>
        )}

        {phase === 'proof' && (
          <section aria-labelledby="p73-proof" className={styles.proof}>
            <h1
              id="p73-proof"
              ref={heading}
              tabIndex={-1}
              className={styles.h1}
            >
              {PROOF.title}
            </h1>
            <div className={styles.proofSheet}>
              <h2 className={styles.mono}>{PROOF.yours}</h2>
              <p className={styles.proofLine}>
                {used > BUDGET_HOURS
                  ? PROOF.overflows(h(used), h(used - BUDGET_HOURS))
                  : PROOF.fits(h(used))}
              </p>
              <p>{PROOF.ideas(ideas.length)}</p>
            </div>
            {!revealed ? (
              <button
                type="button"
                className={`button ${styles.revealButton}`}
                onClick={() => setRevealed(true)}
              >
                {PROOF.reveal}
              </button>
            ) : (
              <Reveal ideas={ideas.length} headingRef={revealHeading} />
            )}
            {revealed && (
              <div className={styles.next}>
                <p className={styles.mono}>{NEXT.kicker}</p>
                <h2 className={styles.nextTitle}>{NEXT.title}</h2>
                <p>{NEXT.text}</p>
                <div className={styles.actions}>
                  <a
                    className="button"
                    href={canAdvance ? continueHref : undefined}
                    aria-disabled={!canAdvance || undefined}
                    onClick={continueToDayTwo}
                  >
                    Ко второй главе →
                  </a>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => {
                      for (const idea of ideas) onToggleFeature(idea);
                      setBriefFeatures([]);
                      setJournal([]);
                      setRevealed(false);
                      setShowMine(false);
                      setFresh(null);
                      setPhase('brief');
                    }}
                  >
                    {NEXT.restart}
                  </button>
                </div>
                {!canAdvance && advanceReason && (
                  <p className={styles.small} role="status">
                    {advanceReason}
                  </p>
                )}
                <p className={styles.small}>
                  Ваш план сохранён. Во второй главе вы решите, что сделать
                  сами, а что поручить AI.
                </p>
              </div>
            )}
          </section>
        )}
      </div>

      <div className={styles.side} ref={product}>
        <div className={styles.rulers}>
          <HourRuler
            features={ordered}
            fresh={fresh}
            label={revealed ? RULER.yours : undefined}
          />
          {revealed && (
            <HourRuler
              features={MANDATORY_FEATURE_IDS}
              label={RULER.mine}
              real
            />
          )}
        </div>
        {revealed && (
          <div
            className={styles.compare}
            role="group"
            aria-label={PROOF.compare}
          >
            <span className={styles.mono}>{PROOF.compare}</span>
            <button
              type="button"
              aria-pressed={!showMine}
              onClick={() => setShowMine(false)}
            >
              {PROOF.yourPage}
            </button>
            <button
              type="button"
              aria-pressed={showMine}
              onClick={() => setShowMine(true)}
            >
              {PROOF.myPage}
            </button>
          </div>
        )}
        <Stage
          features={showMine ? MANDATORY_FEATURE_IDS : ordered}
          fresh={showMine ? null : fresh}
          device={device}
          onDeviceChange={setDevice}
          label={showMine ? 'Моя страница' : 'Ваш продукт'}
        />
        <section className={styles.journal} aria-labelledby="p73-journal">
          <h2 id="p73-journal" className={styles.mono}>
            {JOURNAL.title}
          </h2>
          {journal.length === 0 ? (
            <p className={styles.small}>{JOURNAL.empty}</p>
          ) : (
            <ol className={styles.journalList}>
              {journal.slice(0, 6).map((e) => (
                <li key={e.id} data-optional={e.optional || undefined}>
                  {e.text}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

function Ref({ id }: { id: string }) {
  const file = id.startsWith('D-') ? 'DECISIONS.md' : 'AI_WORKLOG.md';
  const href = evidenceSourceUrl(file);
  return href ? (
    <a href={href} className={styles.ref} target="_blank" rel="noreferrer">
      {id}
    </a>
  ) : (
    <span className={styles.ref}>{id}</span>
  );
}

function Reveal({
  ideas,
  headingRef,
}: {
  ideas: number;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
}) {
  return (
    <article className={styles.reveal} aria-labelledby="p73-mine">
      <p className={styles.revealMeta}>
        <Provenance kind="real" />
      </p>
      <h2 id="p73-mine" ref={headingRef} tabIndex={-1}>
        {PROOF.mineTitle}
      </h2>
      <ul className={styles.mine}>
        {PROOF.mine.map((m) => (
          <li key={m.text}>
            <p>{m.text}</p>
            <p className={styles.refs}>
              {PROOF.sources}:{' '}
              {m.refs.map((r, i) => (
                <span key={r}>
                  {i > 0 && ', '}
                  <Ref id={r} />
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <p className={styles.modelWeek}>
        <Provenance kind="model" /> {PROOF.modelWeek}{' '}
        <span className={styles.refs}>
          {PROOF.modelWeekRefs.map((r) => (
            <Ref key={r} id={r} />
          ))}
        </span>
      </p>
      <p className={styles.verdict}>
        {ideas === 0 ? PROOF.same : PROOF.different(ideas)}
      </p>
      <div className={styles.reason}>
        <p className={styles.mono}>{PROOF.reason}</p>
        <p className={styles.reasonText}>{PROOF.reasonText}</p>
      </div>
      <p className={styles.chronology}>{PROOF.chronology}</p>
    </article>
  );
}
