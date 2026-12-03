import { useLayoutEffect, useRef } from 'react';
import { FEATURE_BY_ID } from '../../content/scenario.ru';
import type { PreviewState } from '../../engine/types';
import { Stage, type StageNote } from '../kit';
import { fiveStory } from '../story/five.ru';
import {
  findInspectionTarget,
  measuredSource,
  measuresDevice,
  type TaggedMeasuredFinding,
} from './inspectionTargets';
import styles from './Verification.module.css';

type StageFinding = {
  finding: TaggedMeasuredFinding;
  status: 'open' | 'accepted' | 'repaired' | 'rechecking';
};

export type InspectionPass = 'ready' | 'scanning' | 'recorded' | 'failed';

const { control } = fiveStory;
const MARK_TONE = {
  open: 'risk',
  accepted: 'real',
  repaired: 'fix',
  rechecking: 'real',
} as const;

function stageNote({ finding, status }: StageFinding): StageNote {
  const { source } = finding;
  return {
    block:
      source.kind === 'defect'
        ? FEATURE_BY_ID[source.feature].previewBlock
        : source.layer === 'mobile'
          ? 'journey'
          : 'hero',
    text: control.mark[status],
    tone: MARK_TONE[status],
  };
}

export function VerificationStage({
  preview,
  phase,
  findings,
  repaired,
  activeFinding,
  rechecking,
  onDeviceChange,
}: {
  preview: PreviewState;
  phase: InspectionPass;
  findings: readonly (StageFinding & { status: 'open' | 'accepted' })[];
  repaired?: TaggedMeasuredFinding;
  activeFinding?: TaggedMeasuredFinding;
  rechecking: boolean;
  onDeviceChange: (device: PreviewState['device']) => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const visible: StageFinding[] = findings.filter(({ finding }) =>
    measuresDevice(finding, preview.device),
  );
  if (repaired && measuresDevice(repaired, preview.device)) {
    visible.unshift({ finding: repaired, status: 'repaired' });
  }
  const activeOnDevice =
    activeFinding && measuresDevice(activeFinding, preview.device);
  const focus =
    rechecking && activeOnDevice
      ? { finding: activeFinding, status: 'rechecking' as const }
      : visible.find(({ finding }) => finding.key === activeFinding?.key);
  const notes = focus ? [stageNote(focus)] : [];

  useLayoutEffect(() => {
    const marked: HTMLElement[] = [];
    for (const { finding, status } of visible) {
      const target = findInspectionTarget(
        frame.current,
        measuredSource(finding),
        status === 'repaired',
      );
      if (!target) continue;

      // These annotations describe the visible product, never the measuring fixture.
      target.dataset.stageFinding = finding.key;
      target.dataset.stageFindingState = status;
      if (finding.key === focus?.finding.key)
        target.dataset.stageFindingActive = '';
      marked.push(target);
    }

    return () => {
      for (const target of marked) {
        delete target.dataset.stageFinding;
        delete target.dataset.stageFindingState;
        delete target.dataset.stageFindingActive;
      }
    };
  }, [focus?.finding.key, visible]);

  const caption = rechecking
    ? control.stageRechecking
    : activeFinding && !activeOnDevice
      ? control.stagePhoneFinding
      : control.stage[phase];

  return (
    <div
      className={styles.stageProof}
      ref={frame}
      data-release-stage=""
      data-stage-active-finding={focus?.finding.key}
      data-inspection-pass={phase}
    >
      <Stage
        preview={preview}
        label={control.stageLabel}
        caption={caption}
        notes={notes}
        onDeviceChange={onDeviceChange}
      />
    </div>
  );
}
