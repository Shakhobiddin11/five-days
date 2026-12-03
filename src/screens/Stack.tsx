import {
  NOT_USED,
  NOT_USED_LEAD,
  NOT_USED_TITLE,
  STACK,
  STACK_FACTS,
  STACK_LABELS,
  STACK_LEAD,
  type StackItem,
} from '../content/stack.ru';
import { COPY } from '../content/copy.ru';
import screens from './Screens.module.css';
import styles from './Stack.module.css';

function Item({ item }: { item: StackItem }) {
  return (
    <li className={styles.item}>
      <h3 className={styles.name}>{item.name}</h3>
      <p className={styles.does}>{item.does}</p>
      <p className={styles.why}>
        <span className={styles.label}>{STACK_LABELS.why}</span> {item.why}
      </p>
      {item.packages?.length ? (
        <p className={styles.packages}>
          <span className={styles.visuallyHidden}>
            {STACK_LABELS.packages}:{' '}
          </span>
          {item.packages.map((name) => (
            <code key={name}>{name}</code>
          ))}
        </p>
      ) : null}
    </li>
  );
}

/** Hash routing owns `location.hash`, so the index scrolls instead. */
function jump(id: string) {
  const heading = document.getElementById(id);
  if (!heading) return;
  const reduce = window.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  heading.closest('section')?.scrollIntoView?.({
    behavior: reduce ? 'auto' : 'smooth',
    block: 'start',
  });
  heading.focus({ preventScroll: true });
}

export function Stack() {
  return (
    <section className={`${screens.page} ${styles.page}`}>
      <h1 tabIndex={-1}>{COPY.stack}</h1>
      <p className={styles.lead}>{STACK_LEAD}</p>

      <h2 className={styles.visuallyHidden}>{STACK_LABELS.facts}</h2>
      <dl className={styles.facts}>
        {STACK_FACTS.map((fact) => (
          <div key={fact.label} className={styles.fact}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <nav className={styles.index} aria-label={STACK_LABELS.index}>
        <p className={styles.indexTitle} aria-hidden="true">
          {STACK_LABELS.index}
        </p>
        <ol>
          {STACK.map((group, index) => (
            <li key={group.id}>
              <button type="button" onClick={() => jump(`stack-${group.id}`)}>
                <span className={styles.num}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                {group.title}
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => jump('stack-not-used')}>
              {NOT_USED_TITLE}
            </button>
          </li>
        </ol>
      </nav>

      {STACK.map((group, index) => (
        <section
          key={group.id}
          className={styles.group}
          aria-labelledby={`stack-${group.id}`}
        >
          <div className={styles.groupHead}>
            <span className={styles.num} aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h2 id={`stack-${group.id}`} className={styles.h2} tabIndex={-1}>
              {group.title}
            </h2>
            <p className={styles.summary}>{group.summary}</p>
          </div>
          <ul className={styles.items}>
            {group.items.map((item) => (
              <Item key={item.name} item={item} />
            ))}
          </ul>
        </section>
      ))}

      <section className={styles.notUsed} aria-labelledby="stack-not-used">
        <h2
          id="stack-not-used"
          className={`${styles.notUsedTitle} ${styles.h2Focus}`}
          tabIndex={-1}
        >
          {NOT_USED_TITLE}
        </h2>
        <p className={styles.summary}>{NOT_USED_LEAD}</p>
        <ul className={styles.notUsedItems}>
          {NOT_USED.map((item) => (
            <li key={item.name} className={styles.notUsedItem}>
              <h3 className={styles.name}>{item.name}</h3>
              <p className={styles.does}>{item.why}</p>
              <p className={styles.why}>
                <span className={styles.label}>{STACK_LABELS.instead}</span>{' '}
                {item.instead}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
