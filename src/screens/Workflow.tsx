import { COPY } from '../content/copy.ru';
import styles from './Screens.module.css';

export function Workflow() {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>{COPY.workflow}</p>
      <h1 tabIndex={-1}>{COPY.workflowTitle}</h1>
      <p className={styles.placeholder}>{COPY.inProgress}</p>
    </section>
  );
}
