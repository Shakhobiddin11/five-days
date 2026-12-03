import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import ruler from './HourRuler.module.css';

export function HourBreakdown({
  rows,
  total,
  estimate,
  buttonClass,
  available = true,
  fallbackFocus,
}: {
  rows: readonly { id: string; label: string; value: string }[];
  total: string;
  estimate?: string;
  buttonClass?: string;
  available?: boolean;
  fallbackFocus?: RefObject<HTMLElement | null>;
}) {
  const heading = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [triggerFocused, setTriggerFocused] = useState(false);

  useLayoutEffect(() => {
    if (!available && !open && triggerFocused) {
      fallbackFocus?.current?.focus({ preventScroll: true });
    }
  }, [available, fallbackFocus, open, triggerFocused]);

  if (!available && !open && !triggerFocused) return null;

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={`${ruler.detailsButton} ${buttonClass ?? ''}`}
        aria-haspopup="dialog"
        onFocus={() => setTriggerFocused(true)}
        onBlur={() => setTriggerFocused(false)}
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        Расчёт часов
      </button>
      <dialog
        className={ruler.details}
        ref={dialog}
        aria-labelledby={heading}
        onClose={() => {
          setOpen(false);
          const target = available ? trigger.current : fallbackFocus?.current;
          target?.focus({ preventScroll: true });
        }}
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
