import { useLayoutEffect, useRef, useState } from 'react';
import { HourBreakdown } from '../chapters/kit/HourBreakdown';
import { BUDGET_HOURS, FEATURE_BY_ID } from '../content/scenario.ru';
import type { FeatureId } from '../engine/types';
import { RULER } from './story.ru';
import labels from './RulerLabels.module.css';
import styles from './p73.module.css';

const SCALE = 42; // just above the largest plan (41,5 ч by hand)
const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
export const h = (value: number) => `${fmt.format(value)} ч`;

/**
 * Thirty hours as a physical strip: every planned feature takes its own
 * segment, and anything past the 30-hour mark spills over in signal hatch.
 * The dashed marker shows where the same plan would end with AI.
 */
export function HourRuler({
  features,
  fresh,
  label = RULER.label,
  real = false,
}: {
  features: readonly FeatureId[];
  fresh?: FeatureId | null;
  label?: string;
  real?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLElement>(null);
  const [needsLabels, setNeedsLabels] = useState(false);
  const used = features.reduce((s, id) => s + FEATURE_BY_ID[id].hours.self, 0);
  const withAi = features.reduce((s, id) => s + FEATURE_BY_ID[id].hours.ai, 0);
  const over = Math.max(0, used - BUDGET_HOURS);
  const pct = (value: number) => `${(value / SCALE) * 100}%`;

  useLayoutEffect(() => {
    const ruler = track.current;
    if (!ruler) return;
    const numbers = [
      ...ruler.querySelectorAll('[data-protected-ruler-number]'),
    ];
    const measure = () =>
      setNeedsLabels(
        numbers.some(
          (number) => getComputedStyle(number).visibility === 'hidden',
        ),
      );
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(ruler);
    return () => observer.disconnect();
  }, [features]);

  return (
    <figure className={styles.ruler} data-over={over > 0} data-real={real}>
      <figcaption className={styles.rulerHead} ref={caption} tabIndex={-1}>
        <span className={styles.mono}>{label}</span>
        <strong aria-live={real ? undefined : 'polite'}>
          {RULER.byHand(h(used))}
          {over > 0 && (
            <span className={styles.overText}> · {RULER.over(h(over))}</span>
          )}
        </strong>
      </figcaption>
      <div className={styles.track} ref={track} data-protected-ruler="">
        <div className={styles.segments} aria-hidden="true">
          {features.map((id) => {
            const feature = FEATURE_BY_ID[id];
            const value = String(feature.hours.self);
            return (
              <span
                key={id}
                className={`${styles.segment} ${labels.segment}`}
                data-fresh={fresh === id || undefined}
                data-optional={!feature.mandatory || undefined}
                style={{ flexBasis: pct(feature.hours.self) }}
                title={`${feature.title} · ${h(feature.hours.self)}`}
              >
                <span
                  className={labels.number}
                  data-length={value.length}
                  data-protected-ruler-number=""
                >
                  {value}
                </span>
              </span>
            );
          })}
        </div>
        {over > 0 && (
          <span
            aria-hidden="true"
            className={styles.spill}
            style={{ left: pct(BUDGET_HOURS), width: pct(over) }}
          />
        )}
        <span
          aria-hidden="true"
          className={styles.budgetMark}
          style={{ left: pct(BUDGET_HOURS) }}
        >
          <span>{RULER.budget}</span>
        </span>
        {features.length > 0 && (
          <span
            aria-hidden="true"
            className={styles.aiMark}
            style={{ left: pct(withAi) }}
          >
            <span>{RULER.withAi(h(withAi))}</span>
          </span>
        )}
        <HourBreakdown
          available={needsLabels}
          fallbackFocus={caption}
          buttonClass={labels.trigger}
          total={`${RULER.byHand(h(used))}. Бюджет ${h(BUDGET_HOURS)}.`}
          estimate={RULER.withAi(h(withAi))}
          rows={features.map((id) => ({
            id,
            label: FEATURE_BY_ID[id].title,
            value: h(FEATURE_BY_ID[id].hours.self),
          }))}
        />
      </div>
    </figure>
  );
}
