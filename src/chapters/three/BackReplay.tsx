import { useState } from 'react';
import { Provenance } from '../../components/Provenance';
import { evidenceSourceUrl } from '../../content/evidence';
import { FEATURED_CASE } from '../../content/featuredCase.ru';
import styles from './BackReplay.module.css';

type Phase = 'ready' | 'loop' | 'fixed';

const originalSource = evidenceSourceUrl(
  'src/screens/Release.tsx#L4-L8',
  '0055f5f2a9c6d61c65ede13f5af31338bfd2bc64',
);
const reviewSource = evidenceSourceUrl('docs/codex/P0-fixes-prompt.md#L26-L33');

const ORIGINAL_PATH = ['#/finale', '#/release', '#/finale'] as const;
const CORRECTED_PATH = ['#/finale', '#/day/5'] as const;

function RouteTrace({ steps }: { steps: readonly string[] }) {
  return (
    <ol className={styles.trace} aria-label="Последовательность переходов">
      {steps.map((step, index) => (
        <li key={step + index}>
          {index > 0 && <span aria-hidden="true">→</span>}
          <code>{step}</code>
        </li>
      ))}
    </ol>
  );
}

export function BackReplay({
  onInspect,
  review,
}: {
  onInspect: () => void;
  review?: { label: string; onConfirm: () => void };
}) {
  const [phase, setPhase] = useState<Phase>('ready');
  const fixed = phase === 'fixed';
  const visited = phase !== 'ready';
  const screen = fixed ? 'day5' : 'finale';
  const outcome = fixed
    ? 'Теперь «Назад» возвращает на экран проверки.'
    : visited
      ? 'Вы попали на экран выпуска, и он снова открыл финал.'
      : 'Вы только что выпустили продукт.';

  return (
    <section
      className={styles.case}
      aria-labelledby="back-replay-title"
      data-back-replay={phase}
    >
      <div className={styles.meta}>
        <p>Кейс ревью · PR №1</p>
        <Provenance kind="real" />
      </div>
      <h2 id="back-replay-title">Вернитесь к проверке после выпуска</h2>
      <p className={styles.intro}>
        Нажмите «Назад» в реконструкции и проследите, где окажетесь.
      </p>

      <figure className={styles.browser} aria-label="Реконструкция перехода">
        <div className={styles.browserBar}>
          <button
            className={styles.back}
            type="button"
            aria-label={
              fixed ? 'Начать реконструкцию заново' : 'Назад в реконструкции'
            }
            onClick={() => setPhase(fixed ? 'ready' : 'loop')}
          >
            <span aria-hidden="true">←</span> {fixed ? 'Сначала' : 'Назад'}
          </button>
          <div className={styles.address}>
            <code>{fixed ? '#/day/5' : '#/finale'}</code>
            <span>{fixed ? 'Исправлено' : 'Версия до ревью'}</span>
          </div>
        </div>
        <div className={styles.paper} data-back-replay-screen={screen}>
          <p>ПЯТЬ ДНЕЙ</p>
          <strong key={phase} className={styles.screenTitle}>
            {fixed ? 'День 5. Проверка' : 'Финал'}
          </strong>
          <p className={styles.outcome} role="status" aria-atomic="true">
            {outcome}
          </p>
        </div>
        <figcaption className={styles.caption}>
          Реконструкция переходов из PR №1
        </figcaption>
      </figure>

      {visited && (
        <>
          <dl
            className={styles.transcript}
            aria-label="Переходы по кнопке «Назад»"
          >
            <div className={styles.record} data-active={!fixed || undefined}>
              <dt>До исправления</dt>
              <dd>
                <RouteTrace steps={ORIGINAL_PATH} />
                <p>Открывается финал, с которого вы ушли.</p>
              </dd>
            </div>
            <div className={styles.record} data-active={fixed || undefined}>
              <dt>После исправления</dt>
              <dd>
                {fixed ? (
                  <>
                    <RouteTrace steps={CORRECTED_PATH} />
                    <p>Можно снова запустить проверку.</p>
                  </>
                ) : (
                  <p>Сравните, куда ведёт исправленный переход.</p>
                )}
              </dd>
            </div>
          </dl>

          <div className={styles.actions}>
            <button
              className={'button' + (fixed ? ' button-secondary' : '')}
              type="button"
              onClick={() => setPhase(fixed ? 'loop' : 'fixed')}
            >
              {fixed ? 'Снова увидеть петлю' : 'Показать после исправления'}
            </button>
            <button
              className={'button' + (fixed ? '' : ' button-secondary')}
              type="button"
              onClick={onInspect}
            >
              Разобрать код
            </button>
            {fixed && review && (
              <button
                type="button"
                className="button button-secondary"
                onClick={review.onConfirm}
              >
                {review.label}
              </button>
            )}
          </div>
        </>
      )}

      <footer className={styles.evidence}>
        <p>
          Claude Code заметил петлю на независимом ревью. Владелец утвердил
          исправление. Codex воспроизвёл ошибку в Chromium и исправил переход.
        </p>
        <ul className={styles.sources} aria-label="Источники кейса">
          {originalSource && (
            <li>
              <a
                href={originalSource}
                target="_blank"
                rel="noopener noreferrer"
              >
                Исходный код
              </a>
            </li>
          )}
          {reviewSource && (
            <li>
              <a href={reviewSource} target="_blank" rel="noopener noreferrer">
                Независимое ревью
              </a>
            </li>
          )}
          {FEATURED_CASE.commitUrl && (
            <li>
              <a
                href={FEATURED_CASE.commitUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Коммит исправления
              </a>
            </li>
          )}
        </ul>
      </footer>
    </section>
  );
}
