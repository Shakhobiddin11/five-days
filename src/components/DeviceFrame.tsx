import styles from './Shell.module.css';

export function DeviceFrame() {
  return (
    <div className={styles.deviceFrame} aria-hidden="true">
      <div className={styles.deviceToolbar}>
        <span />
        <span />
        <span />
      </div>
      <div className={styles.devicePaper}>
        <span className={styles.cursor} />
      </div>
    </div>
  );
}
