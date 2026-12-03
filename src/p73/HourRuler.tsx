import { BUDGET_HOURS, FEATURE_BY_ID } from '../content/scenario.ru';
import type { FeatureId } from '../engine/types';
import { RULER } from './story.ru';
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
  const used = features.reduce((s, id) => s + FEATURE_BY_ID[id].hours.self, 0);
  const withAi = features.reduce((s, id) => s + FEATURE_BY_ID[id].hours.ai, 0);
  const over = Math.max(0, used - BUDGET_HOURS);
  const pct = (value: number) => `${(value / SCALE) * 100}%`;

  return (
    <figure className={styles.ruler} data-over={over > 0} data-real={real}>
      <figcaption className={styles.rulerHead}>
        <span className={styles.mono}>{label}</span>
        <strong aria-live={real ? undefined : 'polite'}>
          {RULER.byHand(h(used))}
          {over > 0 && (
            <span className={styles.overText}> · {RULER.over(h(over))}</span>
          )}
        </strong>
      </figcaption>
      <div className={styles.track} aria-hidden="true">
        <div className={styles.segments}>
          {features.map((id) => (
            <span
              key={id}
              className={styles.segment}
              data-fresh={fresh === id || undefined}
              data-optional={!FEATURE_BY_ID[id].mandatory || undefined}
              style={{ flexBasis: pct(FEATURE_BY_ID[id].hours.self) }}
            >
              <span>{FEATURE_BY_ID[id].hours.self}</span>
            </span>
          ))}
        </div>
        {over > 0 && (
          <span
            className={styles.spill}
            style={{ left: pct(BUDGET_HOURS), width: pct(over) }}
          />
        )}
        <span className={styles.budgetMark} style={{ left: pct(BUDGET_HOURS) }}>
          <span>{RULER.budget}</span>
        </span>
        {features.length > 0 && (
          <span className={styles.aiMark} style={{ left: pct(withAi) }}>
            <span>{RULER.withAi(h(withAi))}</span>
          </span>
        )}
      </div>
    </figure>
  );
}
