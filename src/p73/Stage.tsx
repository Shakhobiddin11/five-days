import { useEffect, useRef } from 'react';
import { FEATURE_BY_ID } from '../content/scenario.ru';
import {
  PREVIEW_BLOCK_IDS,
  type FeatureId,
  type PreviewBlockId,
  type PreviewState,
} from '../engine/types';
import { DeviceFrame } from '../preview/DeviceFrame';
import styles from './p73.module.css';

export function blocksFor(features: readonly FeatureId[]): PreviewBlockId[] {
  const set = new Set(features.map((id) => FEATURE_BY_ID[id].previewBlock));
  if (features.includes('core')) {
    set.add('header');
    set.add('hero');
    set.add('footer');
  }
  return PREVIEW_BLOCK_IDS.filter((b) => set.has(b));
}

/**
 * The product, centre stage. It renders the real preview blocks; when a
 * feature arrives, its block is scrolled into the window and outlined so
 * the visitor sees exactly what their click changed.
 */
export function Stage({
  features,
  fresh,
  device,
  onDeviceChange,
  label,
}: {
  features: readonly FeatureId[];
  fresh: FeatureId | null;
  device: PreviewState['device'];
  onDeviceChange?: (device: PreviewState['device']) => void;
  label: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const blocks = blocksFor(features);
  const state: PreviewState = {
    stage: blocks.length ? 'content' : 'empty',
    blocks,
    layers: [],
    defects: [],
    device,
  };

  useEffect(() => {
    const root = host.current;
    if (!fresh || !root) return;
    const block = FEATURE_BY_ID[fresh].previewBlock;
    const el = root.querySelector<HTMLElement>(
      `[data-preview-block="${block}"]`,
    );
    const scroller = root.querySelector<HTMLElement>('[data-stage-scroll]');
    if (!el || !scroller) return;
    el.classList.add('p73-fresh');
    const centreBlock = () => {
      if (!scroller.clientHeight) return;
      const box = el.getBoundingClientRect();
      const view = scroller.getBoundingClientRect();
      const centred =
        box.top -
        view.top +
        scroller.scrollTop -
        (view.height - box.height) / 2;
      const reduce = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      scroller.scrollTo({
        top: Math.max(0, centred),
        behavior: reduce ? 'auto' : 'smooth',
      });
    };
    // The frame rescales after a block mounts; scroll once layout settles.
    const settle = window.setTimeout(centreBlock, 140);
    let hidden = !scroller.clientHeight;
    const resize = new ResizeObserver(() => {
      const visible = scroller.clientHeight > 0;
      if (window.innerWidth < 1024 && hidden && visible) centreBlock();
      hidden = !visible;
    });
    resize.observe(scroller);
    const timer = window.setTimeout(
      () => el.classList.remove('p73-fresh'),
      1600,
    );
    return () => {
      window.clearTimeout(settle);
      window.clearTimeout(timer);
      resize.disconnect();
      el.classList.remove('p73-fresh');
    };
  }, [fresh, features]);

  return (
    <section className={styles.stage} aria-label={label} ref={host}>
      <div className={styles.stageScroll} data-stage-scroll="">
        <DeviceFrame
          state={state}
          onDeviceChange={onDeviceChange}
          showSummary={false}
        />
      </div>
    </section>
  );
}
