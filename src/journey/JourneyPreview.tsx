import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';
import { DeviceFrame } from '../preview/DeviceFrame';
import { Preview } from '../preview/Preview';
import { PREVIEW_COPY } from '../preview/previewCopy.ru';
import { COPY } from '../content/copy.ru';
import type { PreviewState } from '../engine/types';
import styles from '../components/Shell.module.css';

type Props = {
  state: PreviewState;
  onDeviceChange: (device: PreviewState['device']) => void;
};

const desktopQuery = '(min-width: 768px)';
const sheetChange = 'five-days-preview-sheet-change';
const hasSheetEntry = () => window.history.state?.fiveDaysPreview === true;

function subscribeViewport(notify: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}

function subscribeSheet(notify: () => void) {
  window.addEventListener('popstate', notify);
  window.addEventListener('hashchange', notify);
  window.addEventListener(sheetChange, notify);
  return () => {
    window.removeEventListener('popstate', notify);
    window.removeEventListener('hashchange', notify);
    window.removeEventListener(sheetChange, notify);
  };
}

function closeSheet() {
  if (hasSheetEntry()) window.history.back();
}

function PreviewDialog({
  trigger,
  ...props
}: Props & { trigger: RefObject<HTMLButtonElement | null> }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = dialog.current;
    const peekButton = trigger.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element?.showModal();
    closeButton.current?.focus();
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      peekButton?.focus({ preventScroll: true });
    };
  }, [trigger]);

  return (
    <dialog
      id="preview-sheet"
      ref={dialog}
      className={styles.sheet}
      aria-labelledby="preview-sheet-title"
      onCancel={(event) => {
        event.preventDefault();
        closeSheet();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return;
        const controls =
          event.currentTarget.querySelectorAll<HTMLButtonElement>(
            'button:not([disabled]):not([data-preview] *)',
          );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
    >
      <header className={styles.sheetHeader}>
        <h2 id="preview-sheet-title">{COPY.preview}</h2>
        <button
          ref={closeButton}
          type="button"
          className={styles.closeButton}
          onClick={closeSheet}
          aria-label="Свернуть превью"
        >
          ×
        </button>
      </header>
      <DeviceFrame {...props} />
    </dialog>
  );
}

export function JourneyPreview(props: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  const wide = useSyncExternalStore(
    subscribeViewport,
    () => window.matchMedia(desktopQuery).matches,
    () => false,
  );
  const expanded = useSyncExternalStore(
    subscribeSheet,
    hasSheetEntry,
    () => false,
  );
  const status = PREVIEW_COPY.summary(props.state);

  if (wide)
    return (
      <aside className={styles.preview} aria-label={COPY.preview}>
        <div className={styles.previewInner}>
          <p className={styles.previewLabel}>{COPY.preview}</p>
          <DeviceFrame {...props} />
        </div>
      </aside>
    );

  return (
    <aside
      className={styles.preview}
      aria-label={COPY.preview}
      data-release-origin
    >
      <div className={styles.thumbnail} aria-hidden="true">
        <div className={styles.thumbnailCanvas}>
          <Preview
            state={{ ...props.state, device: 'phone' }}
            animate={false}
            showSummary={false}
          />
        </div>
      </div>
      <button
        type="button"
        ref={trigger}
        className={styles.peekButton}
        aria-label="Развернуть превью"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        aria-controls={expanded ? 'preview-sheet' : undefined}
        onClick={() => {
          if (hasSheetEntry()) return;
          window.history.pushState(
            { fiveDaysPreview: true },
            '',
            window.location.href,
          );
          window.dispatchEvent(new Event(sheetChange));
        }}
      >
        <span key={status} className={styles.peekPulse} aria-hidden="true" />
        <span className={styles.previewLabel}>{COPY.preview}</span>
        <span className={styles.peekStatus} aria-live="polite">
          {status}
        </span>
      </button>
      {expanded && <PreviewDialog {...props} trigger={trigger} />}
    </aside>
  );
}
