import { useEffect, useRef, useState } from 'react';
import {
  BUDGET_HOURS,
  FEATURE_BY_ID,
  FEATURES,
  LAYER_BY_ID,
  LAYERS,
} from '../../content/scenario.ru';
import {
  canAdvance,
  executorFor,
  hoursBreakdown,
  hoursLeft,
} from '../../engine/selectors';
import type { LayerId } from '../../engine/types';
import {
  ChapterLayout,
  HourRuler,
  hours,
  NextChapter,
  Reveal,
  Situation,
  stagePreview,
  type Segment,
} from '../kit';
import { REQUIREMENTS } from '../story/one.ru';
import {
  LAYER_STORY,
  NEXT_FOUR,
  POLISH,
  PROOF_FOUR,
  polishPrevious,
  polishVerdict,
} from '../story/four.ru';
import type { ChapterProps } from '../types';
import { Wipe } from './Wipe';
import parts from '../parts.module.css';
import styles from './four.module.css';

type Phase = 'polish' | 'proof';
const ORDER = FEATURES.map((f) => f.id);

export function ChapterFour({ state, dispatch }: ChapterProps) {
  const [phase, setPhase] = useState<Phase>('polish');
  const [focus, setFocus] = useState<LayerId>('design');
  const [feedback, setFeedback] = useState<{ layer: LayerId; text: string }>();
  const [replay, setReplay] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const heading = useRef<HTMLHeadingElement>(null);
  const revealHeading = useRef<HTMLHeadingElement>(null);
  const previousPhase = useRef(phase);

  useEffect(() => {
    const changed = previousPhase.current !== phase;
    previousPhase.current = phase;
    if (!changed) window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
    if (changed) {
      heading.current?.scrollIntoView({
        block: phase === 'proof' ? 'start' : 'end',
      });
    }
  }, [phase]);
  useEffect(() => {
    if (revealed) revealHeading.current?.focus();
  }, [revealed]);

  const plan = ORDER.filter((id) => state.kept.includes(id));
  const left = hoursLeft(state);
  const { review, fixes } = hoursBreakdown(state);

  function toggle(id: LayerId) {
    const on = state.layers.includes(id);
    const layer = LAYER_BY_ID[id];
    setFocus(id);
    if (!on && layer.hours > left) {
      setFeedback({
        layer: id,
        text: POLISH.cannot(
          layer.title,
          hours(layer.hours),
          state.layers.length > 0,
        ),
      });
      return;
    }
    dispatch({ type: 'TOGGLE_LAYER', layer: id });
    setFeedback({
      layer: id,
      text: (on ? POLISH.removed : POLISH.added)(
        layer.title,
        hours(layer.hours),
      ),
    });
  }

  const segments: Segment[] = [
    ...plan.map((id) => {
      const isAi = executorFor(state, id) === 'ai';
      return {
        id,
        hours: FEATURE_BY_ID[id].hours[isAi ? 'ai' : 'self'],
        tone: isAi ? ('ai' as const) : ('self' as const),
        label:
          REQUIREMENTS.find((r) => r.feature === id)?.becomes ??
          FEATURE_BY_ID[id].title,
      };
    }),
    ...(review + fixes > 0
      ? [
          {
            id: 'review',
            hours: review + fixes,
            tone: 'review' as const,
            label: 'Проверка',
          },
        ]
      : []),
    ...LAYERS.filter((l) => state.layers.includes(l.id)).map((l) => ({
      id: l.id,
      hours: l.hours,
      tone: 'quality' as const,
      label: l.title,
    })),
  ];

  const others = state.layers.filter((l) => l !== focus);
  const shown = focus === 'mobile' ? 'phone' : device;
  const before = stagePreview(plan, shown, {
    stage: 'assembled',
    layers: others,
  });
  const after = stagePreview(plan, shown, {
    stage: 'assembled',
    layers: [...others, focus],
  });
  const story4 = LAYER_STORY[focus];

  const product = (
    <>
      <HourRuler
        segments={segments}
        fresh={state.layers.includes(focus) ? focus : null}
        label="Модельные часы недели"
        status={`${hours(BUDGET_HOURS - left)} из ${hours(BUDGET_HOURS)}`}
      />
      <div className={styles.release} aria-label={POLISH.release}>
        <p className={parts.mono}>{POLISH.release}</p>
        <ul className={styles.releaseChips}>
          {LAYERS.map((l) => (
            <li
              key={l.id}
              data-on={state.layers.includes(l.id)}
              data-focus={focus === l.id}
            >
              {l.title}
              <span className={styles.visuallyHidden}>
                {state.layers.includes(l.id) ? ' — в релизе' : ' — вне релиза'}
              </span>
            </li>
          ))}
        </ul>
        {state.layers.length === 0 && (
          <p className={styles.releaseNone}>{POLISH.releaseNone}</p>
        )}
      </div>
      <div className={styles.demoBar}>
        <p className={parts.mono}>
          {POLISH.showing} · {LAYER_BY_ID[focus].title}
        </p>
        <div className={styles.demoTools}>
          {focus === 'motion' && (
            <button
              type="button"
              className={styles.tool}
              onClick={() => setReplay((n) => n + 1)}
            >
              {POLISH.replay}
            </button>
          )}
          {focus !== 'mobile' && (
            <div
              role="group"
              aria-label="Устройство"
              className={styles.demoTools}
            >
              {(['phone', 'desktop'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={styles.tool}
                  aria-pressed={device === d}
                  onClick={() => setDevice(d)}
                >
                  {d === 'phone' ? 'Телефон' : 'Компьютер'}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <Wipe
        before={before}
        after={after}
        replay={replay}
        focusBlock={story4.block}
        key={focus}
        current={state.layers.includes(focus) ? 'after' : 'before'}
        mode={focus === 'mobile' || focus === 'design' ? 'side' : 'wipe'}
        edge={
          focus === 'mobile' && !others.includes('mobile')
            ? POLISH.edge
            : undefined
        }
        labels={{
          before: POLISH.before,
          after: POLISH.after,
          handle: POLISH.wipe,
          switch: POLISH.switch,
          current: POLISH.current,
          stamp: POLISH.stamp,
        }}
      />
      <p className={styles.demoNote}>{POLISH.demoNote}</p>
    </>
  );

  let story;
  if (phase === 'polish') {
    story = (
      <section aria-labelledby="ch4-polish">
        <h1 id="ch4-polish" ref={heading} tabIndex={-1} className={parts.h1}>
          {POLISH.title}
        </h1>
        <Situation {...POLISH.situation} previously={polishPrevious(state)} />
        <div className={styles.how}>
          <p className={parts.mono}>{POLISH.howLabel}</p>
          <ol>
            {POLISH.how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <ul className={styles.layers}>
          {LAYERS.map((l) => {
            const on = state.layers.includes(l.id);
            const picked = focus === l.id;
            const s = LAYER_STORY[l.id];
            return (
              <li
                key={l.id}
                className={styles.layer}
                data-on={on}
                data-focus={picked}
              >
                <button
                  type="button"
                  className={styles.layerPick}
                  aria-pressed={picked}
                  onClick={() => {
                    setFocus(l.id);
                    setFeedback(undefined);
                  }}
                >
                  <span className={styles.layerHours} aria-hidden="true">
                    {hours(l.hours)}
                  </span>
                  <span className={styles.layerBody}>
                    <strong>{l.title}</strong>
                    <span>{s.what}</span>
                  </span>
                </button>
                <button
                  type="button"
                  className={styles.layerToggle}
                  aria-pressed={on}
                  aria-label={`${l.title}: ${on ? POLISH.remove : POLISH.add(hours(l.hours))}`}
                  onClick={() => toggle(l.id)}
                >
                  <span className={styles.check} aria-hidden="true" />
                  {on ? POLISH.inRelease : POLISH.toRelease(hours(l.hours))}
                </button>
                <p className={styles.message} role="status">
                  {feedback?.layer === l.id ? feedback.text : ''}
                </p>
                {picked && (
                  <div className={styles.layerDetail}>
                    <p className={styles.layerLook}>{s.look}</p>
                    <p>
                      <span className={parts.mono}>{POLISH.without}</span>{' '}
                      {s.without}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <div className={styles.decide}>
          <p className={styles.total} key={state.layers.length}>
            {POLISH.total(state.layers.length, hours(left))}
          </p>
          <button
            type="button"
            className="button"
            onClick={() => {
              setFeedback(undefined);
              setPhase('proof');
            }}
          >
            {POLISH.confirm}
          </button>
        </div>
      </section>
    );
  } else {
    const gate = canAdvance(state, 'day4');
    story = (
      <section aria-labelledby="ch4-proof">
        <h1 id="ch4-proof" ref={heading} tabIndex={-1} className={parts.h1}>
          {PROOF_FOUR.title}
        </h1>
        <div className={parts.proofSheet}>
          <p className={parts.mono}>Ваша отделка</p>
          <p className={parts.proofLine}>
            {PROOF_FOUR.yours(state.layers.length)}
          </p>
          <p>{POLISH.left(hours(left))}</p>
        </div>
        {!revealed ? (
          <button
            type="button"
            className="button"
            onClick={() => setRevealed(true)}
          >
            {PROOF_FOUR.reveal}
          </button>
        ) : (
          <>
            <Reveal
              ref={revealHeading}
              title={PROOF_FOUR.real.title}
              points={PROOF_FOUR.real.points}
              model={PROOF_FOUR.real.model}
              verdict={polishVerdict(state.layers)}
              chronology={PROOF_FOUR.real.chronology}
            />
            <NextChapter
              n={5}
              title={NEXT_FOUR.title}
              text={NEXT_FOUR.text}
              action={
                <>
                  <button
                    type="button"
                    className="button"
                    disabled={!gate.allowed}
                    onClick={() => dispatch({ type: 'ADVANCE' })}
                  >
                    {NEXT_FOUR.go}
                  </button>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => {
                      setRevealed(false);
                      setPhase('polish');
                    }}
                  >
                    Изменить отделку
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
      className={styles.chapter}
      kicker="Глава 4 из 5 · Отделка"
      story={story}
      product={product}
      pinned={phase !== 'proof'}
    />
  );
}
