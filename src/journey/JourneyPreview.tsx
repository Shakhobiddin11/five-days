import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';
import { DeviceFrame } from '../preview/DeviceFrame';
import { Preview } from '../preview/Preview';
import { COPY } from '../content/copy.ru';
import type { PreviewState, RunState } from '../engine/types';
import { Provenance } from '../components/Provenance';
import { previewChange, previewStory } from './previewStory.ru';
import styles from '../components/Shell.module.css';

type Props = {
  state: PreviewState;
  onDeviceChange: (device: PreviewState['device']) => void;
};

type Story = ReturnType<typeof previewStory>;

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
  story,
  ...props
}: Props & { trigger: RefObject<HTMLButtonElement | null>; story: Story }) {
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
      const returnTarget = peekButton?.isConnected
        ? peekButton
        : document.getElementById('preview-trigger');
      returnTarget?.focus({ preventScroll: true });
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
        <div>
          <h2 id="preview-sheet-title">{COPY.preview}</h2>
          <p>{story.detail}</p>
        </div>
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
      <div className={styles.sheetProvenance}>
        <Provenance kind="model" />
        <p>Здесь видны последствия решений в симуляции.</p>
      </div>
      <DeviceFrame {...props} showSummary={false} />
    </dialog>
  );
}

export function JourneyPreview({
  day,
  edited,
  run,
  overBudget,
  ...props
}: Props & {
  day: number;
  edited: boolean;
  run: RunState;
  overBudget: boolean;
}) {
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
  const { state } = props;
  const story = previewStory(day, state, overBudget);
  const visualKey = [
    day,
    state.blocks.join(','),
    state.layers.join(','),
    state.stage === 'assembled' ? state.defects.join(',') : '',
  ].join('|');
  const [snapshot, setSnapshot] = useState<{
    run: RunState;
    key: string;
    day: number;
    state: PreviewState;
    change?: string;
  }>({ run, key: visualKey, day, state });
  if (snapshot.run !== run) {
    setSnapshot({
      run,
      key: visualKey,
      day,
      state,
      change:
        edited && snapshot.day === day && snapshot.key !== visualKey
          ? previewChange(snapshot.state, state)
          : undefined,
    });
  }
  const status = snapshot.change ?? story.short;

  function openPreview() {
    if (hasSheetEntry()) return;
    window.history.pushState(
      { fiveDaysPreview: true },
      '',
      window.location.href,
    );
    window.dispatchEvent(new Event(sheetChange));
  }

  const popup = {
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': expanded,
    'aria-controls': expanded ? 'preview-sheet' : undefined,
  };

  return (
    <aside
      className={styles.preview}
      aria-label={COPY.preview}
      data-release-origin
    >
      {wide ? (
        <div className={styles.previewInner}>
          <div className={styles.previewHeading}>
            <div>
              <p className={styles.previewLabel}>{COPY.preview}</p>
              <strong className={styles.previewStage}>{story.stage}</strong>
            </div>
            <Provenance kind="model" />
          </div>
          <div className={styles.previewNarration}>
            <p>{story.detail}</p>
            <p className={styles.previewChange} role="status">
              {snapshot.change && (
                <span key={snapshot.key}>{snapshot.change}</span>
              )}
            </p>
          </div>
          <button
            type="button"
            ref={trigger}
            id="preview-trigger"
            className={styles.enlargePreview}
            {...popup}
            onClick={openPreview}
          >
            Увеличить макет
          </button>
          <div className={styles.previewProjection}>
            <DeviceFrame {...props} showSummary={false} />
            {snapshot.change && (
              <span
                key={snapshot.key}
                className={styles.previewProofMark}
                data-preview-proof
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      ) : (
        <>
          <div className={styles.thumbnail} aria-hidden="true">
            <div className={styles.thumbnailCanvas}>
              <Preview
                state={{ ...state, device: 'phone' }}
                animate={false}
                showSummary={false}
              />
            </div>
          </div>
          <button
            type="button"
            ref={trigger}
            id="preview-trigger"
            className={styles.peekButton}
            aria-labelledby="preview-peek-label"
            aria-describedby="preview-peek-status"
            {...popup}
            onClick={openPreview}
          >
            <span
              key={status}
              className={styles.peekPulse}
              aria-hidden="true"
            />
            <span className={styles.previewLabel} id="preview-peek-label">
              Открыть макет
            </span>
            <span
              className={styles.peekStatus}
              id="preview-peek-status"
              aria-live="polite"
            >
              {status}
            </span>
          </button>
        </>
      )}
      {expanded && <PreviewDialog {...props} story={story} trigger={trigger} />}
    </aside>
  );
}
