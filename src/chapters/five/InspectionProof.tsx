import { useEffect, useId, useRef, useState } from 'react';
import { Provenance } from '../../components/Provenance';
import { FEATURE_BY_ID, LAYER_BY_ID } from '../../content/scenario.ru';
import { previewState } from '../../engine/selectors';
import type { PreviewState, RunState } from '../../engine/types';
import { DeviceFrame } from '../../preview/DeviceFrame';
import type { PreflightFinding } from '../../qa/runPreflight';
import styles from './InspectionProof.module.css';

export type TaggedMeasuredFinding = Extract<
  PreflightFinding,
  { detection: 'dom' }
>;

type Props = {
  finding: TaggedMeasuredFinding | null;
  state: RunState;
  onClose: () => void;
  trigger?: HTMLElement | null;
};

function InspectionDialog({
  finding,
  state,
  onClose,
  trigger,
}: Omit<Props, 'finding'> & { finding: TaggedMeasuredFinding }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const detailsId = useId();
  const [device, setDevice] = useState<PreviewState['device']>('phone');
  const [located, setLocated] = useState<boolean>();
  const phoneOnly =
    finding.check === 'overflow' || finding.check === 'tapTarget';
  const { source } = finding;
  const marker =
    source.kind === 'defect'
      ? `defect:${source.feature}`
      : `layer:${source.layer}`;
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
      const candidates = frame.current?.querySelectorAll<HTMLElement>(
        '[data-frame-viewport] [data-preview] [data-source]',
      );
      target = Array.from(candidates ?? []).find(
        (node) =>
          node.dataset.source === marker &&
          node.getClientRects().length > 0 &&
          window.getComputedStyle(node).visibility === 'visible',
      );

      if (!target && device === 'phone' && !phoneOnly) {
        setDevice('desktop');
        return;
      }

      setLocated(Boolean(target));
      if (!target) return;
      // This marker is confined to the separate, visible inspection frame.
      target.dataset.inspectionTarget = marker;

      const element = dialog.current;
      if (element) {
        const top = target.getBoundingClientRect().top;
        const bounds = element.getBoundingClientRect();
        if (top > bounds.bottom - 48) {
          element.scrollTop += top - bounds.top - element.clientHeight / 3;
        }
      }
    });

    return () => {
      window.cancelAnimationFrame(raf);
      target?.removeAttribute('data-inspection-target');
    };
  }, [device, marker, phoneOnly, state]);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={detailsId}
      data-inspection-dialog=""
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Tab') {
          event.preventDefault();
          closeButton.current?.focus({ preventScroll: true });
        }
      }}
    >
      <header className={styles.header}>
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
      </header>
      <p className={styles.details} id={detailsId}>
        <strong>{sourceTitle}.</strong> {finding.impact}
      </p>
      <p className={styles.caption} role="status">
        {located === false
          ? 'В этом макете не удалось показать источник из отчёта.'
          : located && sourceCaption}{' '}
        {phoneOnly
          ? 'Эта проверка измеряет макет телефона шириной 375 пикселей.'
          : 'Здесь показан источник из отчёта браузерной проверки.'}
      </p>
      <div className={styles.frame} ref={frame} data-inspection-source={marker}>
        <DeviceFrame state={previewState(state, device)} showSummary={false} />
      </div>
    </dialog>
  );
}

export function InspectionProof({ finding, ...props }: Props) {
  if (!finding) return null;
  return (
    <InspectionDialog
      key={`${finding.key}:${finding.check}`}
      finding={finding}
      {...props}
    />
  );
}
