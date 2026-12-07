import styles from './Release.module.css';

export function ReleaseCue() {
  return (
    <p className={styles.cue} role="status" data-release-cue>
      <span className={styles.marker} aria-hidden="true" />
      Итог симуляции готов
    </p>
  );
}
