import { useLayoutEffect, useRef, useState } from 'react';
import type { PreviewBlockId, PreviewState } from '../../engine/types';
import { DeviceFrame } from '../../preview/DeviceFrame';
import styles from './kit.module.css';

export type NoteTone = 'add' | 'risk' | 'fix' | 'real';
export interface StageNote {
  block: PreviewBlockId;
  text: string;
  tone: NoteTone;
}

/**
 * The product, centre stage. It shows the real preview inside a window
 * with no scrollbar of its own: the window pans to whatever just changed,
 * and «Вся страница» opens it to full height in the page's own scroll.
 * Notes pin a short label to the affected block, so every action has a
 * visible place on the product.
 */
export function Stage({
  preview,
  fresh = null,
  notes = [],
  label,
  onDeviceChange,
  caption,
}: {
  preview: PreviewState;
  fresh?: PreviewBlockId | null;
  notes?: readonly StageNote[];
  label: string;
  onDeviceChange?: (device: PreviewState['device']) => void;
  caption?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const pan = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const target = fresh ?? notes[0]?.block ?? null;
  const notesKey = notes.map((n) => `${n.block}:${n.tone}:${n.text}`).join('|');

  // Pin notes and the arrival highlight onto the preview's own blocks.
  useLayoutEffect(() => {
    const root = pan.current;
    if (!root) return;
    const marked: HTMLElement[] = [];
    for (const note of notes) {
      const el = root.querySelector<HTMLElement>(
        `[data-preview-block="${note.block}"]`,
      );
      if (!el) continue;
      el.dataset.stageNote = note.text;
      el.dataset.stageTone = note.tone;
      marked.push(el);
    }
    const arrived = fresh
      ? root.querySelector<HTMLElement>(`[data-preview-block="${fresh}"]`)
      : null;
    if (arrived) arrived.dataset.stageFresh = '';
    return () => {
      for (const el of marked) {
        delete el.dataset.stageNote;
        delete el.dataset.stageTone;
      }
      if (arrived) delete arrived.dataset.stageFresh;
    };
    // notesKey stands for notes' content.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notesKey, fresh, preview]);

  // Pan the window so the changed block sits in view. The frame rescales
  // after a block mounts, so measure again on the next frames.
  useLayoutEffect(() => {
    const box = host.current;
    const content = pan.current;
    if (!box || !content) return;
    let frame = 0;
    const place = () => {
      if (expanded) {
        content.style.setProperty('--pan', '0px');
        return;
      }
      const el = target
        ? content.querySelector<HTMLElement>(`[data-preview-block="${target}"]`)
        : null;
      const view = box.clientHeight;
      const total = content.scrollHeight;
      let offset = 0;
      if (el && total > view) {
        const top =
          el.getBoundingClientRect().top - content.getBoundingClientRect().top;
        const height = el.getBoundingClientRect().height;
        offset = top - Math.max(16, (view - height) / 2);
        offset = Math.max(0, Math.min(offset, total - view));
      }
      content.style.setProperty('--pan', `${-Math.round(offset)}px`);
    };
    place();
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(place);
    });
    const timer = window.setTimeout(place, 180);
    const resize = new ResizeObserver(() => {
      if (window.innerWidth < 1024 && box.clientHeight > 0) place();
    });
    resize.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      resize.disconnect();
    };
  }, [target, notesKey, preview, expanded]);

  return (
    <section className={styles.stage} aria-label={label}>
      <div className={styles.stageBar}>
        <span className={styles.mono}>{caption ?? label}</span>
        <span className={styles.stageTools}>
          {onDeviceChange &&
            (['phone', 'desktop'] as const).map((d) => (
              <button
                key={d}
                type="button"
                className={styles.toolButton}
                aria-pressed={preview.device === d}
                onClick={() => onDeviceChange(d)}
              >
                {d === 'phone' ? 'Телефон' : 'Компьютер'}
              </button>
            ))}
          <button
            type="button"
            className={styles.toolButton}
            aria-pressed={expanded}
            onClick={() => setExpanded((e) => !e)}
          >
            {expanded ? 'Свернуть' : 'Вся страница'}
          </button>
        </span>
      </div>
      <div
        ref={host}
        className={styles.stageWindow}
        data-expanded={expanded || undefined}
      >
        <div ref={pan} className={styles.stagePan}>
          <DeviceFrame state={preview} showSummary={false} />
        </div>
      </div>
    </section>
  );
}
