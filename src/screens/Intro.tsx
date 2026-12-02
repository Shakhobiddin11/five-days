import { AuthorContacts } from '../components/AuthorContacts';
import { AUTHOR } from '../content/author.ru';
import { COPY } from '../content/copy.ru';
import styles from './Intro.module.css';

const stages = [
  { title: 'Объём', description: 'Выберите функции' },
  { title: 'Делегирование', description: 'Распределите работу' },
  { title: 'Ревью', description: 'Проверьте результат AI' },
  { title: 'Качество', description: 'Улучшите продукт' },
  { title: 'Выпуск', description: 'Оцените риски релиза' },
] as const;

export function Intro({
  onStart,
  onWatch,
}: {
  onStart: () => void;
  onWatch: () => void;
}) {
  return (
    <section className={styles.intro} aria-labelledby="intro-title">
      <div className={styles.story}>
        <p className={styles.eyebrow}>Открытое тестовое задание MOX</p>
        <p className={styles.byline}>
          <strong>{AUTHOR.name}</strong>
          <span lang="en">{AUTHOR.role}</span>
        </p>
        <h1 id="intro-title" className={styles.display} tabIndex={-1}>
          {COPY.introHeadline}
        </h1>
        <p className={styles.lead}>
          <strong>Вы — разработчик.</strong> У вас пять условных дней и{' '}
          <strong>30 модельных часов</strong>. В финале вы сравните свой релиз с
          тем, как сделан этот сайт.
        </p>
        <p className={styles.brief}>
          MOX предложила показать, почему стоит со мной работать. Я сделал
          симуляцию, чтобы вы увидели, как решения о продукте, делегировании и
          качестве меняют релиз.
        </p>
        <div className={styles.actions}>
          <button type="button" className="button" onClick={onStart}>
            {COPY.start}
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={onWatch}
          >
            {COPY.watch}
          </button>
        </div>
        <AuthorContacts variant="compact" />
      </div>
      <div className={styles.plan}>
        <figure className={styles.waitingProduct}>
          <div className={styles.mockup} aria-hidden="true">
            <div className={styles.mockupHeader} />
            <div className={styles.mockupBody}>
              <span />
              <span />
              <span />
            </div>
          </div>
          <figcaption className={styles.previewCaption}>
            <strong>Здесь появится ваш продукт</strong>
            <span>Макет изменится после первого решения.</span>
          </figcaption>
        </figure>
        <h2 id="intro-roadmap" className={styles.roadmapTitle}>
          Пять шагов до релиза
        </h2>
        <ol className={styles.roadmap} aria-labelledby="intro-roadmap">
          {stages.map(({ title, description }) => (
            <li key={title}>
              <div>
                <strong>{title}</strong>
                <span>{description}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
