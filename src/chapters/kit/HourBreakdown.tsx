import { useId, useRef } from 'react';
import ruler from './HourRuler.module.css';

export function HourBreakdown({
  rows,
  total,
  estimate,
  buttonClass,
}: {
  rows: readonly { id: string; label: string; value: string }[];
  total: string;
  estimate?: string;
  buttonClass?: string;
}) {
  const heading = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={`${ruler.detailsButton} ${buttonClass ?? ''}`}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        Расчёт часов
      </button>
      <dialog
        className={ruler.details}
        ref={dialog}
        aria-labelledby={heading}
        onClose={() => trigger.current?.focus({ preventScroll: true })}
      >
        <div className={ruler.detailsHeader}>
          <h2 id={heading}>Расчёт часов</h2>
          <button
            type="button"
            className={ruler.detailsButton}
            onClick={() => dialog.current?.close()}
          >
            Закрыть
          </button>
        </div>
        <p>{total}</p>
        {estimate && <p>{estimate}</p>}
        <dl>
          {rows.map(({ id, label, value }) => (
            <div key={id}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </dialog>
    </>
  );
}
