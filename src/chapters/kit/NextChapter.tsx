import type { ReactNode } from 'react';
import styles from './kit.module.css';

/** The next chapter's question, following from this one's outcome. */
export function NextChapter({
  n,
  title,
  text,
  action,
}: {
  n: number | null;
  title: string;
  text: string;
  action: ReactNode;
}) {
  return (
    <aside className={styles.next} aria-label="Дальше">
      <p className={styles.mono}>{n ? `Глава ${n} из 5` : 'Финал'}</p>
      <p className={styles.nextTitle}>{title}</p>
      <p>{text}</p>
      <div className={styles.actions}>{action}</div>
    </aside>
  );
}
