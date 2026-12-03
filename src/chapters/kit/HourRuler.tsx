import { useId, useRef, type CSSProperties } from 'react';
import ruler from './HourRuler.module.css';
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
  const heading = useId();
  const breakdown = useRef<HTMLDialogElement>(null);
  const breakdownButton = useRef<HTMLButtonElement>(null);
  const used = segments.reduce((s, x) => s + x.hours, 0);
  const over = Math.max(0, used - budget);
  const scale = Math.max(42, Math.ceil(used + 1));
  const pct = (v: number) => `${(v / scale) * 100}%`;

  return (
    <figure className={styles.ruler} data-over={over > 0} data-muted={muted}>
      <figcaption className={styles.rulerHead}>
        <span className={styles.mono}>{label}</span>
        <div className={ruler.readout}>
          <strong aria-live={muted ? undefined : 'polite'}>
            {status ?? `${hours(used)} из ${hours(budget)}`}
            {over > 0 && (
              <span className={styles.overText}>
                {' '}
                · не помещается {hours(over)}
              </span>
            )}
          </strong>
          <button
            ref={breakdownButton}
            type="button"
            className={ruler.detailsButton}
            aria-haspopup="dialog"
            onClick={() => breakdown.current?.showModal()}
          >
            Расчёт часов
          </button>
        </div>
      </figcaption>
      <div className={styles.track} data-ruler-track="" aria-hidden="true">
        <div className={styles.segments}>
          {segments.map((s) => {
            const value = fmt.format(s.hours);
            return (
              <span
                key={s.id}
                className={`${styles.segment} ${ruler.segment}`}
                data-ruler-segment={s.id}
                data-hours={s.hours}
                data-tone={s.tone}
                data-fresh={fresh === s.id || undefined}
                style={{ flexBasis: pct(s.hours) }}
                title={
                  s.label ? `${s.label} · ${hours(s.hours)}` : hours(s.hours)
                }
              >
                <span
                  className={ruler.number}
                  data-ruler-number=""
                  data-length={value.length}
                >
                  {value}
                </span>
              </span>
            );
          })}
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
          <>
            <span className={styles.marker} style={{ left: pct(marker.at) }} />
            <span
              className={ruler.projection}
              style={
                {
                  '--projection': pct(marker.at),
                  '--projection-width': `${marker.text.length}ch`,
                } as CSSProperties
              }
            >
              {marker.text}
            </span>
          </>
        )}
      </div>
      <dialog
        className={ruler.details}
        ref={breakdown}
        aria-labelledby={heading}
        onClose={() => breakdownButton.current?.focus({ preventScroll: true })}
      >
        <div className={ruler.detailsHeader}>
          <h2 id={heading}>Расчёт часов</h2>
          <button
            type="button"
            className={ruler.detailsButton}
            onClick={() => breakdown.current?.close()}
          >
            Закрыть
          </button>
        </div>
        <p>
          По модели {hours(used)} из {hours(budget)}.
        </p>
        {marker && <p>{marker.text}</p>}
        <dl>
          {segments.map((s) => (
            <div key={s.id}>
              <dt>{s.label ?? 'Работа по плану'}</dt>
              <dd>{hours(s.hours)}</dd>
            </div>
          ))}
        </dl>
      </dialog>
    </figure>
  );
}
