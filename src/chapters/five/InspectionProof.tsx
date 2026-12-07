import { useEffect, useId, useRef, useState } from 'react';
import { Provenance } from '../../components/Provenance';
import { FEATURE_BY_ID, LAYER_BY_ID } from '../../content/scenario.ru';
import { previewState } from '../../engine/selectors';
import type { PreviewState, RunState } from '../../engine/types';
import { DeviceFrame } from '../../preview/DeviceFrame';
import { fiveStory } from '../story/five.ru';
import styles from './InspectionProof.module.css';
import {
  findInspectionTarget,
  measuredSource,
  measuresDevice,
  type TaggedMeasuredFinding,
} from './inspectionTargets';

type Props = {
  finding: TaggedMeasuredFinding | null;
  state: RunState;
  beforeRepair?: RunState;
  onClose: () => void;
  trigger?: HTMLElement | null;
};

const { control } = fiveStory;

function InspectionDialog({
  finding,
  state,
  beforeRepair,
  onClose,
  trigger,
}: Omit<Props, 'finding'> & { finding: TaggedMeasuredFinding }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const detailsId = useId();
  const [device, setDevice] = useState<PreviewState['device']>('phone');
  const [located, setLocated] = useState<boolean>();
  const [view, setView] = useState<'before' | 'after'>('after');
  const repaired = Boolean(beforeRepair && view === 'after');
  const previewRun = view === 'before' && beforeRepair ? beforeRepair : state;
  const phoneOnly = !measuresDevice(finding, 'desktop');
  const { source } = finding;
  const marker = measuredSource(finding);
  const sourceTitle =
    source.kind === 'defect'
      ? FEATURE_BY_ID[source.feature].title
      : LAYER_BY_ID[source.layer].title;
  const sourceCaption =
    marker === 'defect:core'
      ? 'Сплошной контур отмечает полосу в шапке.'
      : marker === 'layer:mobile'
        ? 'Пунктирный контур отмечает группу панелей.'
        : 'Контур отмечает источник в макете.';

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const previousFocus = document.activeElement;
    const returnTarget =
      trigger ?? (previousFocus instanceof HTMLElement ? previousFocus : null);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element.showModal();
    closeButton.current?.focus({ preventScroll: true });

    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      if (returnTarget?.isConnected)
        returnTarget.focus({ preventScroll: true });
    };
  }, [trigger]);

  useEffect(() => {
    let target: HTMLElement | undefined;
    const raf = window.requestAnimationFrame(() => {
      target = findInspectionTarget(frame.current, marker, repaired);

      if (!target && device === 'phone' && !phoneOnly) {
        setDevice('desktop');
        return;
      }

      setLocated(Boolean(target));
      if (!target) return;
      // This marker is confined to the separate, visible inspection frame.
      target.dataset.inspectionTarget = marker;
      target.dataset.inspectionTargetState = repaired ? 'repaired' : 'open';

      const element = dialog.current;
      if (element) {
        const top = target.getBoundingClientRect().top;
        const bounds = element.getBoundingClientRect();
        const start =
          header.current?.getBoundingClientRect().bottom ?? bounds.top;
        if (top < start || top > bounds.bottom - 48) {
          element.scrollTop += top - start - 12;
        }
      }
    });

    return () => {
      window.cancelAnimationFrame(raf);
      target?.removeAttribute('data-inspection-target');
      target?.removeAttribute('data-inspection-target-state');
    };
  }, [device, marker, phoneOnly, previewRun, repaired]);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={detailsId}
      data-inspection-dialog=""
      data-inspection-mode={beforeRepair ? 'repair' : 'finding'}
      data-inspection-view={beforeRepair ? view : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return;
        const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>(
          'button:not(:disabled):not([data-preview] *)',
        );
        const first = buttons.item(0);
        const last = buttons.item(buttons.length - 1);
        if (document.activeElement !== (event.shiftKey ? first : last)) return;
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus({ preventScroll: true });
      }}
    >
      <header className={styles.header} ref={header}>
        <div>
          <Provenance kind="measured" />
          <h2 id={titleId}>{finding.title}</h2>
        </div>
        <button
          className={styles.close}
          type="button"
          ref={closeButton}
          onClick={onClose}
          aria-label="Закрыть осмотр макета"
        >
          ×
        </button>
        {beforeRepair && (
          <div
            className={styles.compare}
            role="group"
            aria-label={control.compareLabel}
          >
            {(['before', 'after'] as const).map((nextView) => (
              <button
                type="button"
                key={nextView}
                className="button button-secondary"
                aria-pressed={view === nextView}
                onClick={() => {
                  if (view === nextView) return;
                  setLocated(undefined);
                  setView(nextView);
                }}
              >
                {nextView === 'before'
                  ? control.beforeRepair
                  : control.afterRepair}
              </button>
            ))}
          </div>
        )}
      </header>
      <p className={styles.details} id={detailsId}>
        <strong>{sourceTitle}.</strong> {finding.impact}
      </p>
      <p className={styles.caption} role="status">
        {located === false
          ? control.missingTarget
          : located && (repaired ? control.repairedPreview : sourceCaption)}
        {phoneOnly && <> {control.phoneMeasurement}</>}
      </p>
      <div className={styles.frame} ref={frame} data-inspection-source={marker}>
        <DeviceFrame
          state={previewState(previewRun, device)}
          showSummary={false}
        />
      </div>
    </dialog>
  );
}

export function InspectionProof({ finding, ...props }: Props) {
  if (!finding) return null;
  return (
    <InspectionDialog
      key={`${finding.key}:${finding.check}:${Boolean(props.beforeRepair)}`}
      finding={finding}
      {...props}
    />
  );
}
