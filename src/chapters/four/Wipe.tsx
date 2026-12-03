import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { DeviceFrame } from '../../preview/DeviceFrame';
import type { PreviewState } from '../../engine/types';
import styles from './four.module.css';

export type CompareMode = 'wipe' | 'side';

interface Labels {
  before: string;
  after: string;
  handle: string;
  switch: string;
}

/**
 * Before and after, two ways.
 *
 * `wipe` — the "after" sits over the "before" and is revealed up to a native
 * range handle. Honest only when both share a layout (contrast, motion, a
 * test mark).
 *
 * `side` — two pages side by side, for layers that change the layout (type
 * system, mobile grid), where a shutter would cut two different pages into
 * one jumble. On a narrow screen it becomes a two-state switch.
 */
export function Wipe({
  before,
  after,
  labels,
  mode = 'wipe',
  replay = 0,
  edge,
}: {
  before: PreviewState;
  after: PreviewState;
  labels: Labels;
  mode?: CompareMode;
  replay?: number;
  /** A note pinned to the before page's right edge, e.g. what overflows. */
  edge?: ReactNode;
}) {
  const [at, setAt] = useState(50);
  const [show, setShow] = useState<'before' | 'after'>('after');
  const id = useId();

  const beforePage = (
    <div className={styles.page}>
      <DeviceFrame state={before} showSummary={false} />
      {edge && (
        <span className={styles.edge} aria-hidden="true">
          <span>{edge}</span>
        </span>
      )}
    </div>
  );
  const afterPage = (
    <div className={styles.page} key={replay}>
      <DeviceFrame state={after} showSummary={false} />
    </div>
  );

  if (mode === 'side')
    return (
      <figure className={styles.wipe} data-mode="side">
        <div className={styles.switch} role="group" aria-label={labels.switch}>
          {(['before', 'after'] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={show === s}
              onClick={() => setShow(s)}
            >
              {labels[s]}
            </button>
          ))}
        </div>
        <div className={styles.sideWindow} data-show={show}>
          <div className={styles.side} data-side="before">
            <p className={styles.sideLabel}>{labels.before}</p>
            {beforePage}
          </div>
          <div className={styles.side} data-side="after">
            <p className={styles.sideLabel}>{labels.after}</p>
            {afterPage}
          </div>
        </div>
      </figure>
    );

  return (
    <figure className={styles.wipe} data-mode="wipe">
      <div
        className={styles.wipeWindow}
        style={{ '--at': `${at}%` } as CSSProperties}
      >
        <div className={styles.wipeLayer} aria-hidden="true">
          {beforePage}
        </div>
        <div className={styles.wipeLayer} data-after>
          {afterPage}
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
