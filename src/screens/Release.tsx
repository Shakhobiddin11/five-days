import { useLayoutEffect, useRef } from 'react';
import type { Route, RouteParams } from '../app/router';
import { COPY } from '../content/copy.ru';
import type { PreviewState } from '../engine/types';
import { DeviceFrame } from '../preview/DeviceFrame';
import styles from './Release.module.css';

function invertFrame(origin: DOMRect | null, viewport: DOMRect): string {
  if (!origin || !viewport.width || !viewport.height) return 'none';
  const left = Math.max(origin.left, viewport.left);
  const top = Math.max(origin.top, viewport.top);
  const width = Math.min(origin.right, viewport.right) - left;
  const height = Math.min(origin.bottom, viewport.bottom) - top;
  if (width <= 0 || height <= 0) return 'none';

  return `translate(${left - viewport.left}px, ${top - viewport.top}px) scale(${width / viewport.width}, ${height / viewport.height})`;
}

export function Release({
  state,
  origin,
  navigate,
}: {
  state: PreviewState;
  origin: DOMRect | null;
  navigate: (
    route: Route,
    params?: RouteParams,
    options?: { replace?: boolean },
  ) => void;
}) {
  const surface = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = surface.current;
    if (!element) return;

    const entry = window.location.hash;
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const inverse = reduced
      ? 'none'
      : invertFrame(origin, element.getBoundingClientRect());
    const duration = reduced || inverse === 'none' ? 200 : 700;
    const keyframes =
      inverse === 'none'
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ transform: inverse }, { transform: 'none' }];

    let active = true;
    function complete() {
      if (!active || window.location.hash !== entry) return;
      active = false;
      navigate('finale', undefined, { replace: true });
    }

    element.dataset.releaseMotion = inverse === 'none' ? 'fade' : 'expand';
    const easing = getComputedStyle(element).getPropertyValue('--ease').trim();
    const animation = element.animate?.(keyframes, {
      duration,
      easing: inverse === 'none' ? 'linear' : easing || 'ease',
      fill: 'both',
    });
    const fallback = window.setTimeout(complete, duration);
    void animation?.finished.then(complete, () => undefined);

    return () => {
      active = false;
      window.clearTimeout(fallback);
      animation?.cancel();
    };
  }, [navigate, origin]);

  return (
    <section className={styles.overlay} data-release-transition>
      <div ref={surface} className={styles.surface} data-release-surface>
        <div className={styles.content}>
          <div className={styles.heading}>
            <h1 tabIndex={-1}>{COPY.release}</h1>
            <p role="status">Собираем итог недели…</p>
          </div>
          <div className={styles.preview} aria-hidden="true">
            <DeviceFrame state={state} />
          </div>
        </div>
      </div>
    </section>
  );
}
