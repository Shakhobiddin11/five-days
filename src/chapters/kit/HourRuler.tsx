import styles from './kit.module.css';

export type SegmentTone = 'self' | 'ai' | 'optional' | 'review' | 'quality';
export interface Segment {
  id: string;
  hours: number;
  tone: SegmentTone;
  label?: string;
}

const fmt = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
export const hours = (value: number) => `${fmt.format(value)} ч`;

/**
 * Thirty hours as a physical strip. Every unit of work takes its own
 * segment; anything past the budget line spills over in signal hatch.
 */
export function HourRuler({
  segments,
  budget = 30,
  label,
  status,
  marker,
  fresh,
  muted = false,
}: {
  segments: readonly Segment[];
  budget?: number;
  label: string;
  status?: string;
  marker?: { at: number; text: string };
  fresh?: string | null;
  muted?: boolean;
}) {
  const used = segments.reduce((s, x) => s + x.hours, 0);
  const over = Math.max(0, used - budget);
  const scale = Math.max(42, Math.ceil(used + 1));
  const pct = (v: number) => `${(v / scale) * 100}%`;

  return (
    <figure className={styles.ruler} data-over={over > 0} data-muted={muted}>
      <figcaption className={styles.rulerHead}>
        <span className={styles.mono}>{label}</span>
        <strong aria-live={muted ? undefined : 'polite'}>
          {status ?? `${hours(used)} из ${hours(budget)}`}
          {over > 0 && (
            <span className={styles.overText}>
              {' '}
              · не помещается {hours(over)}
            </span>
          )}
        </strong>
      </figcaption>
      <div className={styles.track} aria-hidden="true">
        <div className={styles.segments}>
          {segments.map((s) => (
            <span
              key={s.id}
              className={styles.segment}
              data-tone={s.tone}
              data-fresh={fresh === s.id || undefined}
              style={{ flexBasis: pct(s.hours) }}
              title={s.label}
            >
              <span>{fmt.format(s.hours)}</span>
            </span>
          ))}
        </div>
        {over > 0 && (
          <span
            className={styles.spill}
            style={{ left: pct(budget), width: pct(over) }}
          />
        )}
        <span className={styles.budgetMark} style={{ left: pct(budget) }}>
          <span>бюджет {hours(budget)}</span>
        </span>
        {marker && (
          <span className={styles.marker} style={{ left: pct(marker.at) }}>
            <span>{marker.text}</span>
          </span>
        )}
      </div>
    </figure>
  );
}
