import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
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
import { LayerProof } from './LayerProof';
import { Wipe } from './Wipe';
import parts from '../parts.module.css';
import styles from './four.module.css';

type Phase = 'polish' | 'proof';
const ORDER = FEATURES.map((f) => f.id);

/** Phones: the comparison opens inside the layer it explains. */
const PHONE = '(max-width: 599px)';
function subscribePhone(change: () => void) {
  const query = window.matchMedia(PHONE);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
}
const isPhone = () => window.matchMedia(PHONE).matches;

export function ChapterFour({ state, dispatch }: ChapterProps) {
  const [phase, setPhase] = useState<Phase>('polish');
  const [focus, setFocus] = useState<LayerId>('design');
  const [viewed, setViewed] = useState<LayerId[]>(['design']);
  const [feedback, setFeedback] = useState<{
    layer: LayerId;
    text: string;
    decided?: boolean;
  }>();
  const [replay, setReplay] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const [comparisonSide, setComparisonSide] = useState<'before' | 'after'>();
  const [wipePosition, setWipePosition] = useState(50);
  // The last change to the release: its hours (signed) and, after a bulk
  // add, the layers it added so it can be undone as one step.
  const [change, setChange] = useState<{
    n: number;
    delta: number;
    bulk?: LayerId[];
  }>();
  const [note, setNote] = useState('');
  const phone = useSyncExternalStore(subscribePhone, isPhone, () => false);
  const rows = useRef(new Map<LayerId, HTMLLIElement>());
  const pickAnchor = useRef<'comparison' | 'layer' | 'decision'>(undefined);
  const followup = useRef<'undo' | 'bulk'>(undefined);
  const bulkButton = useRef<HTMLButtonElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const comparisonControl = useRef<string>(undefined);
  const previousPhone = useRef(phone);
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
  useEffect(() => {
    function restore() {
      setChange(undefined);
      setFeedback(undefined);
      setNote('');
      setPhase('polish');
      setRevealed(false);
      setComparisonSide(undefined);
      setWipePosition(50);
      // A different saved plan: what was compared belongs to the old one.
      setFocus('design');
      setViewed(['design']);
    }
    function trackFocus(event: FocusEvent) {
      comparisonControl.current =
        event.target instanceof HTMLElement
          ? event.target.dataset.comparisonControl
          : undefined;
    }
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    document.addEventListener('focusin', trackFocus);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('hashchange', restore);
      document.removeEventListener('focusin', trackFocus);
    };
  }, []);
  useLayoutEffect(() => {
    if (previousPhone.current === phone) return;
    previousPhone.current = phone;
    const control = comparisonControl.current;
    if (!control || document.activeElement !== document.body) return;
    document
      .querySelector<HTMLElement>(`[data-comparison-control="${control}"]`)
      ?.focus();
  }, [phone]);
  useLayoutEffect(() => {
    const target = followup.current;
    followup.current = undefined;
    if (!target) return;
    (target === 'undo'
      ? undoButton.current
      : (bulkButton.current ?? confirmButton.current)
    )?.focus();
  }, [change]);
  // On phones the comparison moves into the picked row, so the rows shift:
  // bring the picked row to the top, just under the pinned hours.
  useEffect(() => {
    const anchor = pickAnchor.current;
    pickAnchor.current = undefined;
    if (!anchor || !phone) return;
    const row = rows.current.get(focus);
    const target =
      anchor === 'comparison'
        ? row?.querySelector('[data-compare]')
        : anchor === 'decision'
          ? row?.querySelector('[data-layer-decision]')
          : row;
    if (!target) return;
    const panel = document.querySelector('[data-chapter-product]');
    const sticky = panel && getComputedStyle(panel).position === 'sticky';
    const top =
      (sticky
        ? panel.getBoundingClientRect().bottom
        : (document.querySelector('header')?.getBoundingClientRect().bottom ??
          0)) + 8;
    const shift = target.getBoundingClientRect().top - top;
    if (Math.abs(shift) > 4)
      window.scrollBy({
        top: shift,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
  }, [focus, phone]);

  const plan = ORDER.filter((id) => state.kept.includes(id));
  const left = hoursLeft(state);
  const { review, fixes } = hoursBreakdown(state);

  function pick(id: LayerId, anchor: 'comparison' | 'layer' | 'decision') {
    if (id === focus) return;
    pickAnchor.current = anchor;
    setComparisonSide(undefined);
    setWipePosition(50);
    setFocus(id);
    setViewed((v) => (v.includes(id) ? v : [...v, id]));
  }

  // After a decision: the next layer not yet compared, else the approval.
  const nextLayer = (from: LayerId) => {
    const at = LAYERS.findIndex((l) => l.id === from);
    return [...LAYERS.slice(at + 1), ...LAYERS.slice(0, at)].find(
      (l) => !viewed.includes(l.id),
    );
  };

  const missing = LAYERS.filter((l) => !state.layers.includes(l.id));
  const missingHours = missing.reduce((sum, l) => sum + l.hours, 0);

  // Every remaining layer, through the same engine action as one tap each.
  function addAll() {
    if (!missing.length || missingHours > left) return;
    for (const l of missing) dispatch({ type: 'TOGGLE_LAYER', layer: l.id });
    followup.current = 'undo';
    setComparisonSide(undefined);
    setFeedback(undefined);
    setChange((c) => ({
      n: (c?.n ?? 0) + 1,
      delta: -missingHours,
      bulk: missing.map((l) => l.id),
    }));
    setNote(POLISH.addedAll(missing.length, hours(missingHours)));
  }

  function undoAll() {
    const bulk = change?.bulk?.filter((id) => state.layers.includes(id));
    if (!bulk?.length) return;
    const back = bulk.reduce((sum, id) => sum + LAYER_BY_ID[id].hours, 0);
    for (const id of bulk) dispatch({ type: 'TOGGLE_LAYER', layer: id });
    followup.current = 'bulk';
    setComparisonSide(undefined);
    setChange((c) => ({ n: (c?.n ?? 0) + 1, delta: back }));
    setNote(POLISH.undone(hours(back)));
  }

  function toggle(id: LayerId) {
    const on = state.layers.includes(id);
    const layer = LAYER_BY_ID[id];
    pick(id, 'decision');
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
    setComparisonSide(undefined);
    setNote('');
    setChange((c) => ({
      n: (c?.n ?? 0) + 1,
      delta: on ? layer.hours : -layer.hours,
    }));
    setFeedback({
      layer: id,
      decided: true,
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

  const budget = (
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
    </>
  );

  const comparison = (
    <div className={styles.compare} data-compare="">
      <div className={styles.demoBar}>
        <p className={parts.mono}>
          {POLISH.showing} · {LAYER_BY_ID[focus].title}
        </p>
        <div className={styles.demoTools}>
          {focus === 'motion' && (
            <button
              type="button"
              className={styles.tool}
              data-comparison-control="replay"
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
                  data-comparison-control={d}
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
        show={
          comparisonSide ?? (state.layers.includes(focus) ? 'after' : 'before')
        }
        onSideChange={setComparisonSide}
        position={wipePosition}
        onPositionChange={setWipePosition}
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
      {(!phone || phase === 'proof') && (
        <p className={styles.demoNote}>{POLISH.demoNote}</p>
      )}
    </div>
  );

  const product = (
    <>
      {budget}
      {(!phone || phase === 'proof') && comparison}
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
        <div className={styles.cols} aria-hidden="true">
          <span>{POLISH.colLook}</span>
          <span>{POLISH.colDecide}</span>
        </div>
        <ul className={styles.layers}>
          {LAYERS.map((l) => {
            const on = state.layers.includes(l.id);
            const shown = focus === l.id;
            const short = !on && l.hours > left ? l.hours - left : 0;
            const s = LAYER_STORY[l.id];
            return (
              <li
                key={l.id}
                ref={(row) => {
                  if (row) rows.current.set(l.id, row);
                  else rows.current.delete(l.id);
                }}
                className={styles.layer}
                data-on={on}
                data-focus={shown}
              >
                <button
                  type="button"
                  className={styles.layerPick}
                  aria-pressed={shown}
                  onClick={(event) => {
                    pick(l.id, event.detail === 0 ? 'layer' : 'comparison');
                    setFeedback(undefined);
                  }}
                >
                  <span className={styles.layerHours} aria-hidden="true">
                    {hours(l.hours)}
                  </span>
                  <span className={styles.layerBody}>
                    <strong>{l.title}</strong>
                    <span>{s.what}</span>
                    <span className={styles.inspect} aria-hidden="true">
                      {shown ? POLISH.inspecting : POLISH.inspect}
                    </span>
                  </span>
                </button>
                {shown && phone && comparison}
                <div className={styles.decision} data-layer-decision="">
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
                  {short > 0 && (
                    <span className={styles.short}>
                      {POLISH.short(hours(short))}
                    </span>
                  )}
                </div>
                <p className={styles.message} role="status">
                  {feedback?.layer === l.id ? feedback.text : ''}
                </p>
                {feedback?.layer === l.id && feedback.decided && (
                  <p className={styles.next}>
                    {(() => {
                      const n = nextLayer(l.id);
                      return (
                        <button
                          type="button"
                          className={styles.undo}
                          onClick={(event) => {
                            setFeedback(undefined);
                            if (n) {
                              // Keyboard: keep the focused row clear of the
                              // sticky panel (the P7.6 'layer' anchor).
                              pick(
                                n.id,
                                event.detail === 0 ? 'layer' : 'comparison',
                              );
                              rows.current
                                .get(n.id)
                                ?.querySelector<HTMLButtonElement>('button')
                                ?.focus({ preventScroll: phone });
                            } else confirmButton.current?.focus();
                          }}
                        >
                          {n ? POLISH.next(n.title) : POLISH.toConfirm}
                        </button>
                      );
                    })()}
                  </p>
                )}
                {shown && (
                  <div className={styles.layerDetail}>
                    {phone && (
                      <p className={styles.demoNote}>{POLISH.demoNote}</p>
                    )}
                    <p className={styles.layerLook}>
                      <span className={parts.mono}>{POLISH.look}</span> {s.look}
                    </p>
                    <p>
                      <span className={parts.mono}>{POLISH.without}</span>{' '}
                      {s.without}
                    </p>
                    <LayerProof
                      key={`proof-${l.id}`}
                      layer={l.id}
                      show={comparisonSide ?? (on ? 'after' : 'before')}
                      where={`${phone ? 'row' : 'panel'}-${device}`}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <div className={styles.decide}>
          <div className={styles.tally}>
            <ol className={styles.pips} aria-hidden="true">
              {LAYERS.map((l) => (
                <li key={l.id} data-on={state.layers.includes(l.id)} />
              ))}
            </ol>
            {change && change.delta !== 0 && (
              <span
                className={styles.delta}
                key={`delta-${change.n}`}
                data-sign={change.delta > 0 ? 'plus' : 'minus'}
                aria-hidden="true"
              >
                {change.delta > 0 ? '+' : '−'}
                {hours(Math.abs(change.delta))}
              </span>
            )}
            <p className={styles.total} key={`total-${state.layers.length}`}>
              {POLISH.total(state.layers.length, hours(left))}
            </p>
          </div>
          <div className={styles.decideActions}>
            {missing.length > 1 && missingHours <= left && (
              <button
                type="button"
                ref={bulkButton}
                className="button button-secondary"
                onClick={addAll}
              >
                {POLISH.addAll(missing.length, hours(missingHours))}
              </button>
            )}
            <button
              type="button"
              ref={confirmButton}
              className="button"
              onClick={() => {
                setFeedback(undefined);
                setPhase('proof');
              }}
            >
              {POLISH.confirm}
            </button>
          </div>
          <div className={styles.decideNote}>
            <p role="status">
              {note ||
                (missing.length > 1 && missingHours > left
                  ? POLISH.addAllShort(hours(missingHours), hours(left))
                  : '')}
            </p>
            {note && change?.bulk?.some((id) => state.layers.includes(id)) && (
              <button
                type="button"
                className={styles.undo}
                ref={undoButton}
                onClick={undoAll}
              >
                {POLISH.undoAll}
              </button>
            )}
          </div>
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
      kicker="Глава 4 из 5 · Отделка"
      story={story}
      product={product}
      pinned={phase !== 'proof'}
    />
  );
}
