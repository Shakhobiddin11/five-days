import { useEffect, useRef, useState } from 'react';
import {
  BUDGET_HOURS,
  FEATURE_BY_ID,
  FEATURES,
  MANDATORY_FEATURE_IDS,
} from '../../content/scenario.ru';
import { canAdvance } from '../../engine/selectors';
import { STEP_IDS, type FeatureId } from '../../engine/types';
import {
  ChapterLayout,
  HourRuler,
  hours,
  NextChapter,
  Reveal,
  Situation,
  Stage,
  blockOf,
  stagePreview,
  type StageNote,
} from '../kit';
import { reasonFor } from '../story/reasons.ru';
import type { ChapterProps } from '../types';
import {
  BRIEF,
  IDEAS,
  NEXT_ONE,
  PROOF,
  REQUIREMENTS,
  TEMPTATIONS,
} from '../story/one.ru';
import styles from '../parts.module.css';

type Phase = 'brief' | 'ideas' | 'proof';
const ORDER = FEATURES.map((f) => f.id);
const OPTIONAL = FEATURES.filter((f) => !f.mandatory).map((f) => f.id);
const nameOf = (id: FeatureId) =>
  REQUIREMENTS.find((r) => r.feature === id)?.becomes ??
  FEATURE_BY_ID[id].title;
const selfHours = (ids: readonly FeatureId[]) =>
  ids.reduce((s, id) => s + FEATURE_BY_ID[id].hours.self, 0);
const aiHours = (ids: readonly FeatureId[]) =>
  ids.reduce((s, id) => s + FEATURE_BY_ID[id].hours.ai, 0);

export function ChapterOne({ state, dispatch, restored }: ChapterProps) {
  // A run that already went past the brief resumes at the ideas.
  const resumed =
    restored ||
    STEP_IDS.indexOf(state.furthest) > STEP_IDS.indexOf('day1') ||
    state.kept.some((id) => !FEATURE_BY_ID[id].mandatory);
  const [phase, setPhase] = useState<Phase>(resumed ? 'ideas' : 'brief');
  const [placed, setPlaced] = useState<FeatureId[]>(
    resumed ? [...MANDATORY_FEATURE_IDS] : [],
  );
  const [fresh, setFresh] = useState<FeatureId | null>(null);
  const [message, setMessage] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [mine, setMine] = useState(false);
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const heading = useRef<HTMLHeadingElement>(null);
  const revealHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [phase]);
  useEffect(() => {
    if (revealed) revealHeading.current?.focus();
  }, [revealed]);

  const ideas = OPTIONAL.filter((id) => state.kept.includes(id));
  const plan = ORDER.filter((id) => placed.includes(id) || ideas.includes(id));
  const used = selfHours(plan);
  const over = Math.max(0, used - BUDGET_HOURS);
  const allPlaced = placed.length === MANDATORY_FEATURE_IDS.length;
  const guide = REQUIREMENTS.find((r) => !placed.includes(r.feature));

  function place(id: FeatureId) {
    if (placed.includes(id)) return;
    setPlaced((p) => [...p, id]);
    setFresh(id);
    setMessage(BRIEF.placed(nameOf(id), hours(FEATURE_BY_ID[id].hours.self)));
  }

  function toggleIdea(id: FeatureId) {
    const on = ideas.includes(id);
    dispatch({ type: 'TOGGLE_FEATURE', feature: id });
    const next = on ? plan.filter((x) => x !== id) : [...plan, id];
    const total = selfHours(next);
    const h = hours(FEATURE_BY_ID[id].hours.self);
    setFresh(on ? null : id);
    setMessage(
      (on ? IDEAS.removed : IDEAS.added)(nameOf(id), h, hours(total)) +
        (total > BUDGET_HOURS ? IDEAS.over(hours(total - BUDGET_HOURS)) : ''),
    );
  }

  // What the product shows, and what is pinned to it.
  const showMine = phase === 'proof' && revealed && mine;
  const features = showMine ? [...MANDATORY_FEATURE_IDS] : plan;
  const notes: StageNote[] = [];
  if (phase === 'proof' && revealed && !mine)
    for (const id of ideas)
      notes.push({
        block: blockOf(id),
        text: 'нет в моём релизе',
        tone: 'real',
      });
  else if (fresh && plan.includes(fresh))
    notes.push({
      block: blockOf(fresh),
      text: (FEATURE_BY_ID[fresh].mandatory ? BRIEF.note : IDEAS.note)(
        hours(FEATURE_BY_ID[fresh].hours.self),
      ),
      tone: 'add',
    });

  const segments = plan.map((id) => ({
    id,
    hours: FEATURE_BY_ID[id].hours.self,
    tone: FEATURE_BY_ID[id].mandatory
      ? ('self' as const)
      : ('optional' as const),
    label: nameOf(id),
  }));

  const product = (
    <>
      <HourRuler
        segments={segments}
        fresh={fresh}
        label={revealed ? PROOF.yours : 'Часы недели · вручную'}
        status={`${hours(used)} из ${hours(BUDGET_HOURS)}`}
        marker={
          phase !== 'brief' && plan.length
            ? { at: aiHours(plan), text: IDEAS.aiMarker(hours(aiHours(plan))) }
            : undefined
        }
      />
      {revealed && (
        <HourRuler
          segments={MANDATORY_FEATURE_IDS.map((id) => ({
            id,
            hours: FEATURE_BY_ID[id].hours.self,
            tone: 'self' as const,
            label: nameOf(id),
          }))}
          label={PROOF.mine}
          status={`${hours(selfHours(MANDATORY_FEATURE_IDS))} из ${hours(BUDGET_HOURS)}`}
          muted
        />
      )}
      {revealed && (
        <div className={styles.compare} role="group" aria-label={PROOF.compare}>
          <span className={styles.mono}>{PROOF.compare}</span>
          <button
            type="button"
            aria-pressed={!mine}
            onClick={() => setMine(false)}
          >
            {PROOF.yourPage}
          </button>
          <button
            type="button"
            aria-pressed={mine}
            onClick={() => setMine(true)}
          >
            {PROOF.myPage}
          </button>
        </div>
      )}
      <Stage
        preview={stagePreview(features, device)}
        fresh={phase === 'proof' ? null : fresh && blockOf(fresh)}
        notes={notes}
        label={showMine ? 'Моя страница' : 'Ваш продукт'}
        caption={showMine ? 'Моя страница' : 'Ваш продукт · макет'}
        onDeviceChange={setDevice}
      />
    </>
  );

  let story;
  if (phase === 'brief') {
    story = (
      <section aria-labelledby="ch1-brief">
        <h1 id="ch1-brief" ref={heading} tabIndex={-1} className={styles.h1}>
          Бриф: что обязательно
        </h1>
        <Situation {...BRIEF.situation} />
        <ul className={styles.brief}>
          {REQUIREMENTS.map((r) => {
            const on = placed.includes(r.feature);
            return (
              <li key={r.feature}>
                <button
                  type="button"
                  className={styles.requirement}
                  aria-pressed={on}
                  data-guide={
                    guide?.feature === r.feature && placed.length === 0
                  }
                  onClick={() => place(r.feature)}
                  disabled={on}
                >
                  <span className={styles.reqSource}>
                    {r.source === 'mox' ? BRIEF.sourceMox : BRIEF.sourceOwn}
                  </span>
                  <span className={styles.reqAsk}>{r.ask}</span>
                  <span className={styles.reqBecomes}>
                    {on ? '✓ на странице: ' : '→ станет: '}
                    {r.becomes} · {hours(FEATURE_BY_ID[r.feature].hours.self)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className={styles.status} role="status">
          {placed.length === 0 ? BRIEF.hint : message}
        </p>
        {allPlaced ? (
          <div className={styles.milestone}>
            <p>{BRIEF.done(hours(used), hours(BUDGET_HOURS - used))}</p>
            <button
              type="button"
              className="button"
              onClick={() => {
                setFresh(null);
                setMessage('');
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
            onClick={() => {
              const missing = MANDATORY_FEATURE_IDS.filter(
                (id) => !placed.includes(id),
              );
              setPlaced([...MANDATORY_FEATURE_IDS]);
              setFresh(missing.at(-1) ?? null);
              setMessage(
                BRIEF.done(
                  hours(selfHours(MANDATORY_FEATURE_IDS)),
                  hours(BUDGET_HOURS - selfHours(MANDATORY_FEATURE_IDS)),
                ),
              );
            }}
          >
            {BRIEF.addAll}
          </button>
        )}
      </section>
    );
  } else if (phase === 'ideas') {
    story = (
      <section aria-labelledby="ch1-ideas">
        <h1 id="ch1-ideas" ref={heading} tabIndex={-1} className={styles.h1}>
          Идеи, которые просятся в релиз
        </h1>
        <Situation {...IDEAS.situation} />
        <ul className={styles.ideas}>
          {OPTIONAL.map((id) => {
            const on = ideas.includes(id);
            const f = FEATURE_BY_ID[id];
            return (
              <li key={id}>
                <button
                  type="button"
                  className={styles.idea}
                  aria-pressed={on}
                  data-idea={id}
                  onClick={() => toggleIdea(id)}
                >
                  <span className={styles.ideaGlyph} aria-hidden="true" />
                  <span className={styles.ideaHours}>
                    +{hours(f.hours.self)}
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
        <p className={styles.status} role="status" data-over={over > 0}>
          {message ||
            (over > 0
              ? PROOF.overflows(hours(used), hours(over))
              : PROOF.fits(hours(used)))}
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
    );
  } else {
    const gate = canAdvance(state, 'day1');
    story = (
      <section aria-labelledby="ch1-proof">
        <h1 id="ch1-proof" ref={heading} tabIndex={-1} className={styles.h1}>
          {PROOF.title}
        </h1>
        <div className={styles.proofSheet}>
          <p className={styles.mono}>{PROOF.yours}</p>
          <p className={styles.proofLine}>
            {over > 0
              ? PROOF.overflows(hours(used), hours(over))
              : PROOF.fits(hours(used))}
          </p>
          <p>{PROOF.ideas(ideas.length)}</p>
        </div>
        {!revealed ? (
          <button
            type="button"
            className="button"
            onClick={() => setRevealed(true)}
          >
            {PROOF.reveal}
          </button>
        ) : (
          <>
            <Reveal
              ref={revealHeading}
              title={PROOF.real.title}
              points={PROOF.real.points}
              model={PROOF.real.model}
              verdict={
                ideas.length === 0
                  ? PROOF.real.same
                  : PROOF.real.different(ideas.length)
              }
              reason={{ n: 1, text: reasonFor(1).text }}
              chronology={PROOF.real.chronology}
            />
            <NextChapter
              n={2}
              title={NEXT_ONE.title}
              text={NEXT_ONE.text}
              action={
                <>
                  <button
                    type="button"
                    className="button"
                    disabled={!gate.allowed}
                    onClick={() => dispatch({ type: 'ADVANCE' })}
                  >
                    {NEXT_ONE.go}
                  </button>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => {
                      setRevealed(false);
                      setMine(false);
                      setPhase('ideas');
                    }}
                  >
                    Изменить план
                  </button>
                </>
              }
            />
          </>
        )}
      </section>
    );
  }

  return (
    <ChapterLayout
      kicker="Глава 1 из 5 · Обещание"
      story={story}
      product={product}
      pinned={phase !== 'proof'}
    />
  );
}
