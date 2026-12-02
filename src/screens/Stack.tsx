import { COPY } from '../content/copy.ru';
import styles from './Screens.module.css';

export function Stack() {
  return (
    <section className={styles.page}>
      <h1 tabIndex={-1}>{COPY.stack}</h1>
      <p className={styles.placeholder}>{COPY.inProgress}</p>
    </section>
  );
}
