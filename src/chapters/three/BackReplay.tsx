import { useRef, type ReactNode } from 'react';
import { Provenance } from '../../components/Provenance';
import { evidenceSourceUrl } from '../../content/evidence';
import { FEATURED_CASE } from '../../content/featuredCase.ru';
import { Reveal } from '../kit';
import { threeStory } from '../story/three.ru';
import styles from './BackReplay.module.css';

export type ReplayPhase = 'ready' | 'loop' | 'fixed';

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
  ready: [{ label: 'Финал', route: '#/finale' }],
  loop: [
    { label: 'Финал', route: '#/finale' },
    { label: 'Экран выпуска', route: '#/release' },
    { label: 'Тот же финал', route: '#/finale' },
  ],
  fixed: [
    { label: 'Финал', route: '#/finale' },
    { label: 'Проверка', route: '#/day/5' },
  ],
} as const;

const outcomes = {
  ready: 'Финал в пробном выпуске. Попробуйте вернуться к проверке.',
  loop: 'Кнопка «Назад» вернула вас в тот же финал.',
  fixed: 'Кнопка «Назад» вернула вас на экран проверки.',
} as const;

export function BackReplayProduct({ phase }: { phase: ReplayPhase }) {
  const path = paths[phase];
  const current = path.at(-1)!;
  return (
    <figure
      className={styles.browser}
      aria-label="Реконструкция переходов в интерфейсе"
      data-replay-product={phase}
      data-back-replay-screen={phase === 'fixed' ? 'day5' : 'finale'}
    >
      <div className={styles.browserBar}>
        <span>Пробный запуск</span>
        <code>{current.route}</code>
      </div>
      <div className={styles.paper} key={phase}>
        <p>ПЯТЬ ДНЕЙ</p>
        <strong className={styles.screenTitle}>
          {phase === 'fixed' ? 'Проверка перед выпуском' : 'Финал'}
        </strong>
        <p>
          {phase === 'fixed' ? 'Можно снова проверить план.' : 'Итог выпуска'}
        </p>
      </div>
      <figcaption className={styles.caption}>
        {phase === 'ready' ? (
          'Открытый экран'
        ) : (
          <ol
            key={phase}
            className={styles.trace}
            aria-label="Путь после нажатия «Назад»"
          >
            {path.map(({ label, route }, index) => (
              <li
                key={label}
                aria-current={index === path.length - 1 ? 'step' : undefined}
              >
                {index > 0 && <span aria-hidden="true">→</span>}
                <span className={styles.traceNode}>
                  <span>{label}</span>
                  <code>{route}</code>
                </span>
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
  onInspect,
  onContinue,
  code,
}: {
  phase: ReplayPhase;
  onPhaseChange: (phase: ReplayPhase) => void;
  onInspect: () => void;
  onContinue: () => void;
  code: ReactNode;
}) {
  const primary = useRef<HTMLButtonElement>(null);
  const discovered = phase !== 'ready';
  return (
    <section
      className={styles.case}
      aria-label="Пробный выпуск"
      data-back-replay={phase}
    >
      <p className={styles.outcome} role="status" aria-atomic="true">
        {outcomes[phase]}
      </p>
      {discovered && (
        <div className={styles.discovery} key={phase}>
          <div className={styles.meta}>
            <p>Кейс ревью · PR №1</p>
            <Provenance kind="real" />
          </div>
          <p>
            {phase === 'fixed'
              ? 'После исправления финал занимает место экрана выпуска в истории. Предыдущей страницей снова стала проверка.'
              : 'Кнопка «Назад» открыла экран выпуска. Этот экран автоматически снова добавил финал в историю. Повторное нажатие запускает тот же переход.'}
          </p>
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
      )}
      <div className={styles.actions}>
        <button
          ref={primary}
          type="button"
          className="button"
          onClick={() =>
            phase === 'fixed'
              ? onContinue()
              : onPhaseChange(phase === 'ready' ? 'loop' : 'fixed')
          }
          aria-label={phase === 'ready' ? 'Назад в реконструкции' : undefined}
        >
          {phase === 'ready' && <span aria-hidden="true">← </span>}
          {phase === 'ready'
            ? 'Назад'
            : phase === 'loop'
              ? 'Показать после исправления'
              : 'К плану ревью'}
        </button>
        {phase === 'fixed' && (
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              primary.current?.focus();
              onPhaseChange('loop');
            }}
          >
            Снова увидеть петлю
          </button>
        )}
        {discovered && (
          <button
            type="button"
            className="button button-secondary"
            onClick={onInspect}
          >
            Разобрать код
          </button>
        )}
        {phase !== 'fixed' && (
          <button
            type="button"
            className="button button-secondary"
            onClick={onContinue}
          >
            {phase === 'ready' ? 'Пропустить реконструкцию' : 'К плану ревью'}
          </button>
        )}
      </div>
      {discovered && code}
      {phase === 'fixed' && (
        <Reveal
          {...threeStory.proof}
          verdict="Сценарий повторной проверки стал частью автотестов."
        />
      )}
    </section>
  );
}
