import type { ReactNode, Ref } from 'react';
import { Provenance } from '../../components/Provenance';
import { evidenceSourceUrl } from '../../content/evidence';
import { FEATURED_CASE } from '../../content/featuredCase.ru';
import { Reveal } from '../kit';
import { threeStory } from '../story/three.ru';
import styles from './BackReplay.module.css';

export type ReplayPhase =
  'ready' | 'loop' | 'cause' | 'corrected' | 'fixed' | 'record';

const completedSteps: Record<ReplayPhase, number> = {
  ready: 0,
  loop: 1,
  cause: 2,
  corrected: 3,
  fixed: 4,
  record: 4,
};

const originalSource = evidenceSourceUrl(
  'src/screens/Release.tsx#L4-L8',
  '0055f5f2a9c6d61c65ede13f5af31338bfd2bc64',
);
const reviewSource = evidenceSourceUrl('docs/codex/P0-fixes-prompt.md#L26-L33');
const sources = [
  { title: 'Исходный код', href: originalSource },
  { title: 'Независимое ревью', href: reviewSource },
  { title: 'Коммит исправления', href: FEATURED_CASE.commitUrl },
];

const paths = {
  loop: ['Финал', 'Экран выпуска', 'Тот же финал'],
  fixed: ['Финал', 'Проверка'],
};

const routeDetails = [
  { label: 'Проверка', route: '#/day/5' },
  { label: 'Экран выпуска', route: '#/release' },
  { label: 'Финал', route: '#/finale' },
];

export function BackReplayProduct({
  phase,
  backRef,
  onPhaseChange,
  onSkip,
}: {
  phase: ReplayPhase;
  backRef: Ref<HTMLButtonElement>;
  onPhaseChange: (phase: ReplayPhase) => void;
  onSkip: () => void;
}) {
  const verified = phase === 'fixed' || phase === 'record';
  const loop = phase === 'loop' || phase === 'cause';
  const screen = verified ? 'fixed' : loop ? 'loop' : 'ready';
  const canGoBack = phase === 'ready' || phase === 'corrected';
  return (
    <figure
      className={styles.browser}
      aria-label="Реконструкция переходов в интерфейсе"
      data-replay-product={screen}
      data-correction-applied={phase === 'corrected' || undefined}
      data-back-replay-screen={verified ? 'day5' : 'finale'}
    >
      <div className={styles.browserBar}>
        {canGoBack && (
          <button
            ref={backRef}
            type="button"
            className={`button ${styles.back}`}
            aria-controls="replay-screen"
            aria-describedby="replay-back-guide"
            aria-label={
              phase === 'ready'
                ? 'Назад в реконструкции'
                : 'Назад после исправления'
            }
            onClick={() => onPhaseChange(phase === 'ready' ? 'loop' : 'fixed')}
          >
            <span aria-hidden="true">←</span> <span>Назад</span>
          </button>
        )}
        <div className={styles.location}>
          {phase === 'record'
            ? threeStory.investigation.reconstructed
            : threeStory.investigation.historical}
        </div>
      </div>
      {canGoBack && (
        <p id="replay-back-guide" className={styles.guide}>
          {phase === 'corrected'
            ? threeStory.investigation.verify
            : threeStory.investigation.back}
        </p>
      )}
      <div className={styles.paper} id="replay-screen" key={screen}>
        <p>ПЯТЬ ДНЕЙ</p>
        <strong className={styles.screenTitle}>
          {verified ? 'Проверка перед выпуском' : 'Финал'}
        </strong>
        <p>{verified ? 'Можно снова проверить план.' : 'Итог выпуска'}</p>
      </div>
      <figcaption className={styles.caption}>
        {screen === 'ready' ? (
          phase === 'corrected' ? (
            <div className={styles.historyPatch}>
              <p>
                <del>Экран выпуска</del> заменён на <strong>финал</strong>
              </p>
              <p>Переход ещё не проверен</p>
            </div>
          ) : (
            <>
              <span>Открытый экран</span>
              <button type="button" className={styles.skip} onClick={onSkip}>
                Пропустить реконструкцию
              </button>
            </>
          )
        ) : (
          <ol
            key={screen}
            className={styles.trace}
            aria-label="Путь после нажатия «Назад»"
          >
            {paths[screen].map((label, index, path) => (
              <li
                key={label}
                aria-current={index === path.length - 1 ? 'step' : undefined}
              >
                {index > 0 && <span aria-hidden="true">→</span>}
                <span className={styles.traceNode}>{label}</span>
              </li>
            ))}
          </ol>
        )}
      </figcaption>
    </figure>
  );
}

export function BackReplay({
  phase,
  onPhaseChange,
  onContinue,
  code,
  outcomeRef,
  proofRef,
}: {
  phase: ReplayPhase;
  onPhaseChange: (phase: ReplayPhase) => void;
  onContinue: () => void;
  code: ReactNode;
  outcomeRef: Ref<HTMLParagraphElement>;
  proofRef: Ref<HTMLHeadingElement>;
}) {
  const { investigation, replay } = threeStory;
  const completed = completedSteps[phase];
  const beat = replay[phase];
  const detail = 'detail' in beat ? beat.detail : undefined;
  const showCode = phase !== 'ready' && phase !== 'loop';
  const action = {
    ready: undefined,
    loop: () => onPhaseChange('cause'),
    cause: () => onPhaseChange('corrected'),
    corrected: undefined,
    fixed: () => onPhaseChange('record'),
    record: onContinue,
  }[phase];
  return (
    <section
      className={styles.case}
      aria-label="Пробный выпуск"
      data-phase={phase}
    >
      <div className={styles.progress}>
        <div className={styles.progressLabel}>
          <strong>{investigation.label}</strong>
          <span>{investigation.completed(completed)}</span>
        </div>
        {/* eslint-disable-next-line jsx-a11y/no-redundant-roles -- WebKit can suppress the list role when CSS removes its markers. */}
        <ol
          className={styles.progressSteps}
          role="list"
          aria-label={investigation.label}
        >
          {investigation.steps.map((label, index) => (
            <li
              key={label}
              aria-current={index === completed ? 'step' : undefined}
              data-completed={index < completed || undefined}
            >
              <span className={styles.stepMarker} aria-hidden="true">
                {index < completed ? '✓' : index + 1}
              </span>
              <span>
                {label}
                {index < completed && (
                  <span className={styles.srOnly}>. Завершено.</span>
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <p
        className={styles.outcome}
        ref={outcomeRef}
        role="status"
        aria-atomic="true"
        tabIndex={-1}
      >
        {beat.outcome}
      </p>
      {(phase === 'loop' || phase === 'fixed') && (
        <dl className={styles.navigationResult} data-replay-result={phase}>
          <div>
            <dt>{investigation.expected}</dt>
            <dd>{investigation.checkScreen}</dd>
          </div>
          <div>
            <dt>{investigation.observed}</dt>
            <dd>
              {phase === 'fixed' ? investigation.checkScreen : 'Тот же финал'}
            </dd>
          </div>
        </dl>
      )}
      {detail && <p className={styles.discovery}>{detail}</p>}
      {phase === 'record' && (
        <>
          <Reveal
            {...threeStory.proof}
            verdict="Сценарий повторной проверки стал частью автотестов."
            ref={proofRef}
          />
          <div className={styles.discovery}>
            <div className={styles.meta}>
              <p>Кейс ревью · PR №1</p>
              <Provenance kind="real" />
            </div>
            <ul className={styles.sources} aria-label="Источники кейса">
              {sources.map(
                ({ title, href }) =>
                  href && (
                    <li key={title}>
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        {title}
                      </a>
                    </li>
                  ),
              )}
            </ul>
          </div>
          <p>{threeStory.plan.handoff}</p>
        </>
      )}
      {action && 'action' in beat && (
        <div className={styles.actions}>
          <button type="button" className="button" onClick={action}>
            {beat.action}
          </button>
          {phase === 'loop' && (
            <button type="button" className={styles.skip} onClick={onContinue}>
              Пропустить реконструкцию
            </button>
          )}
          {phase === 'record' && (
            <button
              type="button"
              className={styles.skip}
              onClick={() => onPhaseChange('ready')}
            >
              Пройти реконструкцию снова
            </button>
          )}
        </div>
      )}
      {showCode && code}
      {showCode && (
        <details className={styles.routes}>
          <summary>{investigation.causeRoutes}</summary>
          <dl>
            {routeDetails.map(({ label, route }) => (
              <div key={route}>
                <dt>{label}</dt>
                <dd>
                  <code>{route}</code>
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </section>
  );
}
