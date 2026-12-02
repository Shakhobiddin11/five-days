import {
  NOT_USED,
  NOT_USED_TITLE,
  STACK,
  STACK_LEAD,
  type StackItem,
} from '../content/stack.ru';
import { COPY } from '../content/copy.ru';
import screens from './Screens.module.css';
import styles from './Stack.module.css';

function Items({ items }: { items: readonly StackItem[] }) {
  return (
    <dl className={styles.items}>
      {items.map((item) => (
        <div key={item.name} className={styles.item}>
          <dt>{item.name}</dt>
          <dd>{item.why}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Stack() {
  return (
    <section className={`${screens.page} ${styles.page}`}>
      <h1 tabIndex={-1}>{COPY.stack}</h1>
      <p className={styles.lead}>{STACK_LEAD}</p>
      <div className={styles.layout}>
        <div className={styles.used}>
          {STACK.map((group) => (
            <section
              key={group.id}
              className={styles.group}
              aria-labelledby={`stack-${group.id}`}
            >
              <h2 id={`stack-${group.id}`} className={styles.h2}>
                {group.title}
              </h2>
              <Items items={group.items} />
            </section>
          ))}
        </div>
        <section className={styles.notUsed} aria-labelledby="stack-not-used">
          <h2 id="stack-not-used" className={styles.h2}>
            {NOT_USED_TITLE}
          </h2>
          <Items items={NOT_USED} />
        </section>
      </div>
    </section>
  );
}
