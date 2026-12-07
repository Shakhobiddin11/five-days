import { useLayoutEffect, useRef } from 'react';
import type { PreviewState } from '../engine/types';
import { Preview, PreviewSummary } from './Preview';
import { PREVIEW_COPY } from './previewCopy.ru';
import styles from './DeviceFrame.module.css';

type Device = PreviewState['device'];

export function getDefaultPreviewDevice(viewportWidth: number): Device {
  return viewportWidth >= 1200 ? 'desktop' : 'phone';
}

export function DeviceFrame({
  state,
  onDeviceChange,
  debug = false,
  showSummary = true,
}: {
  state: PreviewState;
  onDeviceChange?: (device: Device) => void;
  debug?: boolean;
  showSummary?: boolean;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const host = frame.current;
    const logical = canvas.current;
    if (!host || !logical) return;

    function resize(host: HTMLDivElement, logical: HTMLDivElement) {
      if (!host.clientWidth || !logical.offsetWidth) return;
      const scale = Math.min(1, host.clientWidth / logical.offsetWidth);
      const height = `${Math.ceil(logical.offsetHeight * scale)}px`;
      if (host.style.getPropertyValue('--preview-scale') !== String(scale)) {
        host.style.setProperty('--preview-scale', String(scale));
      }
      if (host.style.getPropertyValue('--preview-height') !== height) {
        host.style.setProperty('--preview-height', height);
      }
    }

    resize(host, logical);
    if (typeof ResizeObserver === 'undefined') return;
    let pending = 0;
    const observer = new ResizeObserver(() => {
      if (pending) return;
      // The window's height is also measured. Write after the observer delivery.
      pending = requestAnimationFrame(() => {
        pending = 0;
        resize(host, logical);
      });
    });
    observer.observe(host);
    observer.observe(logical);
    return () => {
      observer.disconnect();
      if (pending) cancelAnimationFrame(pending);
    };
  }, [state.device]);

  return (
    <div className={styles.frame} data-preview-frame={state.device}>
      {onDeviceChange && (
        <div
          className={styles.controls}
          role="group"
          aria-label={PREVIEW_COPY.deviceGroup}
        >
          {(['phone', 'desktop'] as const).map((device) => (
            <button
              type="button"
              key={device}
              aria-pressed={state.device === device}
              onClick={() => onDeviceChange(device)}
            >
              {PREVIEW_COPY.device[device]}
            </button>
          ))}
        </div>
      )}
      <div className={styles.bezel}>
        <div className={styles.toolbar} aria-hidden="true">
          <span />
          <span />
          <span />
          <strong>Макет · просмотр</strong>
        </div>
        <div ref={frame} className={styles.window}>
          <div
            className={styles.canvas}
            ref={canvas}
            data-frame-viewport={state.device}
          >
            <Preview state={state} showSummary={false} />
          </div>
        </div>
      </div>
      {showSummary && (
        <div className={styles.summary}>
          <PreviewSummary state={state} debug={debug} />
        </div>
      )}
    </div>
  );
}
