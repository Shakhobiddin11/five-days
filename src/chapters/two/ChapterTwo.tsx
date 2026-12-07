import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  BUDGET_HOURS,
  FEATURE_BY_ID,
  FEATURES,
} from '../../content/scenario.ru';
import {
  canAdvance,
  executorFor,
  hoursBreakdown,
  hoursLeft,
  unreviewedDefectFeatures,
} from '../../engine/selectors';
import type { FeatureId } from '../../engine/types';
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
  useFlip,
  type StageNote,
} from '../kit';
import { REQUIREMENTS } from '../story/one.ru';
import { NEXT_TWO, PROOF_TWO, ROLES, TEAM } from '../story/two.ru';
import { reasonFor } from '../story/reasons.ru';
import type { ChapterProps } from '../types';
import styles from '../parts.module.css';

type Phase = 'assign' | 'proof';
const ORDER = FEATURES.map((f) => f.id);
const nameOf = (id: FeatureId) =>
  REQUIREMENTS.find((r) => r.feature === id)?.becomes ??
  FEATURE_BY_ID[id].title;
const toolOf = (id: FeatureId) => ROLES[FEATURE_BY_ID[id].aiTool].name;

export function ChapterTwo({ state, dispatch }: ChapterProps) {
  const [phase, setPhase] = useState<Phase>('assign');
  const [fresh, setFresh] = useState<FeatureId | null>(null);
  const [message, setMessage] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const heading = useRef<HTMLHeadingElement>(null);
  const revealHeading = useRef<HTMLHeadingElement>(null);
  const handoffFocus = useRef<FeatureId | null>(null);

  const plan = ORDER.filter((id) => state.kept.includes(id));
  const ai = plan.filter((id) => executorFor(state, id) === 'ai');
  const self = plan.filter((id) => executorFor(state, id) === 'self');
  const lanes = useFlip<HTMLDivElement>(ai.join());
  useLayoutEffect(() => {
    const feature = handoffFocus.current;
    if (!feature) return;
    handoffFocus.current = null;
    lanes.current
      ?.querySelector<HTMLButtonElement>(`[data-flip="${feature}"] button`)
      ?.focus();
  }, [lanes, state.executors]);
  const left = hoursLeft(state);
  const pending = unreviewedDefectFeatures(state);
  const owed = pending.reduce(
    (s, id) => s + FEATURE_BY_ID[id].aiFailure.reviewHours,
    0,
  );
  const biggest = [...self].sort(
    (a, b) =>
      FEATURE_BY_ID[b].hours.self -
      FEATURE_BY_ID[b].hours.ai -
      (FEATURE_BY_ID[a].hours.self - FEATURE_BY_ID[a].hours.ai),
  )[0];

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [phase]);
  useEffect(() => {
    if (revealed) revealHeading.current?.focus();
  }, [revealed]);

  function assign(id: FeatureId, executor: 'self' | 'ai') {
    dispatch({ type: 'SET_EXECUTOR', feature: id, executor });
    const f = FEATURE_BY_ID[id];
    const diff = hours(f.hours.self - f.hours.ai);
    setFresh(executor === 'ai' ? id : null);
    setMessage(
      executor === 'ai'
        ? TEAM.gave(
            nameOf(id),
            toolOf(id),
            diff,
            hours(f.aiFailure.reviewHours),
          )
        : TEAM.kept(nameOf(id), diff),
    );
  }

  function assignAll(executor: 'self' | 'ai') {
    const from = executor === 'ai' ? self : ai;
    for (const id of from)
      dispatch({ type: 'SET_EXECUTOR', feature: id, executor });
    setFresh(null);
    setMessage('');
  }

  const notes: StageNote[] = pending.map((id) => ({
    block: blockOf(id),
    text: TEAM.noteAi(toolOf(id)),
    tone: 'risk',
  }));
  // The freshest handoff gets the visible note first, so the stage pans to it.
  if (fresh) notes.sort((a) => (a.block === blockOf(fresh) ? -1 : 0));

  const segments = plan.map((id) => {
    const isAi = executorFor(state, id) === 'ai';
    return {
      id,
      hours: FEATURE_BY_ID[id].hours[isAi ? 'ai' : 'self'],
      tone: isAi ? ('ai' as const) : ('self' as const),
      label: nameOf(id),
    };
  });
  const { build } = hoursBreakdown(state);

  const budget = (
    <HourRuler
      segments={segments}
      fresh={fresh}
      label="Модельные часы сборки · сам и с AI"
      status={`${hours(build)} из ${hours(BUDGET_HOURS)}`}
      marker={
        owed > 0 && build + owed <= BUDGET_HOURS
          ? { at: build + owed, text: `+ проверка ≈ ${hours(owed)}` }
          : undefined
      }
    />
  );

  const card = (id: FeatureId) => {
    const f = FEATURE_BY_ID[id];
    const isAi = executorFor(state, id) === 'ai';
    const review = pending.includes(id)
      ? `проверка ≈ ${hours(f.aiFailure.reviewHours)}`
      : 'проверено';
    return (
      <li
        key={id}
        data-flip={id}
        className={styles.task}
        data-executor={isAi ? 'ai' : 'self'}
      >
        <strong>{nameOf(id)}</strong>
        <span className={styles.taskMeta}>
          {isAi
            ? `${toolOf(id)} · ${hours(f.hours.ai)} · ${review}`
            : `вручную · ${hours(f.hours.self)}`}
        </span>
        <button
          type="button"
          className={styles.taskAction}
          data-guide={!isAi && id === biggest && ai.length === 0}
          onClick={(event) => {
            if (event.currentTarget.matches(':focus-visible'))
              handoffFocus.current = id;
            assign(id, isAi ? 'self' : 'ai');
          }}
        >
          {isAi ? TEAM.takeBack : TEAM.give(toolOf(id), hours(f.hours.ai))}
        </button>
      </li>
    );
  };

  let story;
  if (phase === 'assign') {
    const fits = left >= 0;
    story = (
      <section aria-labelledby="ch2-assign">
        <h1 id="ch2-assign" ref={heading} tabIndex={-1} className={styles.h1}>
          {TEAM.title}
        </h1>
        <Situation
          previously={TEAM.situation.previously(
            plan.length,
            hours(plan.reduce((s, id) => s + FEATURE_BY_ID[id].hours.self, 0)),
          )}
          now={TEAM.situation.now}
          stakes={TEAM.situation.stakes}
          goal={TEAM.situation.goal}
        />
        <div className={styles.roles} aria-label={TEAM.rolesLabel} role="group">
          <p className={styles.mono}>
            {TEAM.rolesLabel} · {TEAM.rolesNote}
          </p>
          <dl>
            {(['me', 'codex', 'claude-code', 'chatgpt'] as const).map((k) => (
              <div key={k}>
                <dt>{ROLES[k].name}</dt>
                <dd>{ROLES[k].role}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div ref={lanes} className={styles.lanes}>
          <div className={styles.lane}>
            <h2 className={styles.mono}>
              {TEAM.selfLane} · {self.length}
            </h2>
            <ul>{self.map(card)}</ul>
          </div>
          <div className={styles.lane} data-lane="ai">
            <h2 className={styles.mono}>
              {TEAM.aiLane} · {ai.length}
            </h2>
            {ai.length ? (
              <ul>{ai.map(card)}</ul>
            ) : (
              <p className={styles.laneEmpty}>{TEAM.emptyAi}</p>
            )}
          </div>
        </div>
        <p
          id="assignment-budget-status"
          className={styles.status}
          role="status"
          data-over={!fits}
        >
          {message ||
            (ai.length === 0 && biggest
              ? TEAM.hint(
                  nameOf(biggest),
                  hours(FEATURE_BY_ID[biggest].hours.self),
                  hours(FEATURE_BY_ID[biggest].hours.ai),
                  toolOf(biggest),
                )
              : '')}{' '}
          {fits ? TEAM.left(hours(left)) : TEAM.over(hours(-left))}{' '}
          {TEAM.owed(pending.length, hours(owed))}
        </p>
        <div className={styles.row}>
          <button
            type="button"
            className="button"
            disabled={!fits}
            aria-describedby={fits ? undefined : 'assignment-budget-status'}
            onClick={() => {
              setFresh(null);
              setMessage('');
              setPhase('proof');
            }}
          >
            {TEAM.confirm}
          </button>
          {self.length > 0 ? (
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => assignAll('ai')}
            >
              {TEAM.allAi}
            </button>
          ) : (
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => assignAll('self')}
            >
              {TEAM.allSelf}
            </button>
          )}
          <button
            type="button"
            className={styles.linkButton}
            onClick={() => dispatch({ type: 'GO_TO_STEP', step: 'day1' })}
          >
            {TEAM.back}
          </button>
        </div>
      </section>
    );
  } else {
    const gate = canAdvance(state, 'day2');
    const verdict =
      self.length === 0
        ? PROOF_TWO.real.allAi(pending.length)
        : ai.length === 0
          ? PROOF_TWO.real.allSelf(hours(left))
          : PROOF_TWO.real.mixed(self.length, hours(left));
    story = (
      <section aria-labelledby="ch2-proof">
        <h1 id="ch2-proof" ref={heading} tabIndex={-1} className={styles.h1}>
          {PROOF_TWO.title}
        </h1>
        <div className={styles.proofSheet}>
          <p className={styles.mono}>Ваше распределение</p>
          <p className={styles.proofLine}>
            {PROOF_TWO.yours(ai.length, self.length)}
          </p>
          <p>
            {TEAM.left(hours(left))} {TEAM.owed(pending.length, hours(owed))}
          </p>
        </div>
        {!revealed ? (
          <button
            type="button"
            className="button"
            onClick={() => setRevealed(true)}
          >
            {PROOF_TWO.reveal}
          </button>
        ) : (
          <>
            <Reveal
              ref={revealHeading}
              title={PROOF_TWO.real.title}
              points={PROOF_TWO.real.points}
              model={PROOF_TWO.real.model}
              verdict={verdict}
              reason={{ n: 2, text: reasonFor(2).text }}
              chronology={PROOF_TWO.real.chronology}
            />
            <NextChapter
              n={3}
              title={NEXT_TWO.title}
              text={NEXT_TWO.text}
              action={
                <>
                  <button
                    type="button"
                    className="button"
                    disabled={!gate.allowed}
                    onClick={() => dispatch({ type: 'ADVANCE' })}
                  >
                    {NEXT_TWO.go}
                  </button>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => {
                      setRevealed(false);
                      setPhase('assign');
                    }}
                  >
                    Изменить распределение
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
      kicker="Глава 2 из 5 · Команда"
      story={story}
      product={budget}
      preview={
        <Stage
          preview={stagePreview(plan, device)}
          fresh={fresh && blockOf(fresh)}
          notes={notes}
          label="Ваш продукт"
          caption="Ваш продукт · собирается"
          onDeviceChange={setDevice}
        />
      }
      pinned={phase !== 'proof'}
    />
  );
}
