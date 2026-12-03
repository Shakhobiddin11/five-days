import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { DeviceFrame } from '../../preview/DeviceFrame';
import type { PreviewBlockId, PreviewState } from '../../engine/types';
import styles from './four.module.css';

export type CompareMode = 'wipe' | 'side';

/**
 * Before and after, with the same viewport and pan.
 *
 * `wipe`: the handle only clips the after layer, so dragging never scales
 * or stretches either preview. Honest when both share a layout (contrast,
 * motion, a test mark).
 *
 * `side`: for layers that change the layout (type system, mobile grid) a
 * shutter would cut two different pages into one jumble, so the pages
 * stand side by side; on a narrow screen, a two-state switch.
 */
export function Wipe({
  before,
  after,
  labels,
  replay = 0,
  focusBlock,
  mode = 'wipe',
  edge,
}: {
  before: PreviewState;
  after: PreviewState;
  labels: { before: string; after: string; handle: string; switch: string };
  replay?: number;
  focusBlock: PreviewBlockId;
  mode?: CompareMode;
  /** Pinned to the before page's right edge, e.g. what does not fit. */
  edge?: ReactNode;
}) {
  const [at, setAt] = useState(50);
  const [show, setShow] = useState<'before' | 'after'>('after');
  const id = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const beforeCanvas = useRef<HTMLDivElement>(null);
  const afterCanvas = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const window = viewport.current;
    const first = beforeCanvas.current;
    const second = afterCanvas.current;
    if (!window || !first || !second) return;

    function panToBlock() {
      if (!window || !first || !second) return;
      // Pan by the page that is on screen (one may be switched off).
      const page = second.offsetHeight ? second : first;
      const block = page.querySelector(`[data-preview-block="${focusBlock}"]`);
      const bounds = block?.getBoundingClientRect();
      const height = window.clientHeight;
      const max = Math.max(
        0,
        first.offsetHeight - height,
        second.offsetHeight - height,
      );
      const top = bounds
        ? bounds.top -
          page.getBoundingClientRect().top -
          Math.max(0, (height - bounds.height) / 2)
        : 0;
      window.style.setProperty(
        '--wipe-pan',
        `${-Math.min(max, Math.max(0, top))}px`,
      );
    }

    panToBlock();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(panToBlock);
    observer.observe(window);
    observer.observe(first);
    observer.observe(second);
    return () => observer.disconnect();
  }, [focusBlock, after.device, replay, mode, show]);

  const edgeMark = edge ? (
    <span className={styles.edge} aria-hidden="true">
      <span>{edge}</span>
    </span>
  ) : null;

  if (mode === 'side')
    return (
      <figure className={styles.wipe} data-mode="side">
        <div className={styles.switch} role="group" aria-label={labels.switch}>
          {(['before', 'after'] as const).map((side) => (
            <button
              key={side}
              type="button"
              aria-pressed={show === side}
              onClick={() => setShow(side)}
            >
              {labels[side]}
            </button>
          ))}
        </div>
        <div
          className={styles.sideWindow}
          ref={viewport}
          data-show={show}
          aria-hidden="true"
        >
          <div className={styles.side} data-side="before">
            <p className={styles.sideLabel}>{labels.before}</p>
            <div className={styles.sidePage}>
              <div className={styles.wipeCanvas} ref={beforeCanvas}>
                <DeviceFrame state={before} showSummary={false} />
              </div>
              {edgeMark}
            </div>
          </div>
          <div className={styles.side} data-side="after">
            <p className={styles.sideLabel}>{labels.after}</p>
            <div className={styles.sidePage}>
              <div className={styles.wipeCanvas} ref={afterCanvas}>
                <DeviceFrame state={after} showSummary={false} key={replay} />
              </div>
            </div>
          </div>
        </div>
      </figure>
    );

  return (
    <figure className={styles.wipe}>
      <div
        className={styles.wipeWindow}
        ref={viewport}
        style={{ '--at': `${at}%` } as CSSProperties}
        aria-hidden="true"
      >
        <div className={styles.wipeLayer}>
          <div className={styles.wipeCanvas} ref={beforeCanvas}>
            <DeviceFrame state={before} showSummary={false} />
          </div>
          {edgeMark}
        </div>
        <div className={styles.wipeLayer} data-after>
          <div className={styles.wipeCanvas} ref={afterCanvas}>
            <DeviceFrame state={after} showSummary={false} key={replay} />
          </div>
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
