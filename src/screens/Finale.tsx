import { COPY } from '../content/copy.ru';
import styles from './Screens.module.css';

export function Finale() {
  return (
    <section className={styles.page}>
      <h1 tabIndex={-1}>{COPY.release}</h1>
      <p className={styles.placeholder}>{COPY.inProgress}</p>
    </section>
  );
}
