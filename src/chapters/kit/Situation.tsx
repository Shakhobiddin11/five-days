import styles from './kit.module.css';

/** What happened, what now, why it matters, what you are after. */
export function Situation({
  previously,
  now,
  stakes,
  goal,
}: {
  previously?: string;
  now: string;
  stakes: string;
  goal: string;
}) {
  return (
    <div className={styles.situation}>
      {previously && (
        <p className={styles.previously}>
          <span className={styles.mono}>Ранее</span> {previously}
        </p>
      )}
      <p className={styles.now}>{now}</p>
      <p className={styles.stakes}>{stakes}</p>
      <p className={styles.goal}>
        <span className={styles.mono}>Ваша цель</span> {goal}
      </p>
    </div>
  );
}
