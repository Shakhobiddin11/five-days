import { useId, useState, type CSSProperties } from 'react';
import { DeviceFrame } from '../../preview/DeviceFrame';
import type { PreviewState } from '../../engine/types';
import styles from './four.module.css';

/**
 * Before and after, on the same page: the "after" sits over the "before"
 * and is revealed up to the handle. The handle is a native range input.
 */
export function Wipe({
  before,
  after,
  labels,
  replay = 0,
}: {
  before: PreviewState;
  after: PreviewState;
  labels: { before: string; after: string; handle: string };
  replay?: number;
}) {
  const [at, setAt] = useState(50);
  const id = useId();
  return (
    <figure className={styles.wipe}>
      <div
        className={styles.wipeWindow}
        style={{ '--at': `${at}%` } as CSSProperties}
      >
        <div className={styles.wipeLayer} aria-hidden="true">
          <DeviceFrame state={before} showSummary={false} />
        </div>
        <div className={styles.wipeLayer} data-after key={replay}>
          <DeviceFrame state={after} showSummary={false} />
        </div>
        <span className={styles.wipeLine} aria-hidden="true" />
      </div>
      <figcaption className={styles.wipeLabels}>
        <span>← {labels.before}</span>
        <label htmlFor={id} className={styles.visuallyHidden}>
          {labels.handle}
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={5}
          value={at}
          onChange={(e) => setAt(Number(e.target.value))}
          className={styles.handle}
          aria-valuetext={`${100 - at}% со слоем`}
        />
        <span>{labels.after} →</span>
      </figcaption>
    </figure>
  );
}
