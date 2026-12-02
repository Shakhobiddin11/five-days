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
            <h2 id={`stack-${group.id}`} className={styles.h2}>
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
        <h2 id="stack-not-used" className={styles.notUsedTitle}>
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
