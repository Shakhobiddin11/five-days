import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { DeviceFrame } from '../../preview/DeviceFrame';
import type { PreviewBlockId, PreviewState } from '../../engine/types';
import styles from './four.module.css';

/**
 * Both previews have the same viewport and pan. The handle only clips the
 * after layer, so dragging it never scales or stretches either preview.
 */
export function Wipe({
  before,
  after,
  labels,
  replay = 0,
  focusBlock,
}: {
  before: PreviewState;
  after: PreviewState;
  labels: { before: string; after: string; handle: string };
  replay?: number;
  focusBlock: PreviewBlockId;
}) {
  const [at, setAt] = useState(50);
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
      const block = second.querySelector(
        `[data-preview-block="${focusBlock}"]`,
      );
      const bounds = block?.getBoundingClientRect();
      const height = window.clientHeight;
      const max = Math.max(
        0,
        first.offsetHeight - height,
        second.offsetHeight - height,
      );
      const top = bounds
        ? bounds.top -
          second.getBoundingClientRect().top -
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
  }, [focusBlock, after.device, replay]);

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
