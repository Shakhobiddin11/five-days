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
  recheckingFinding,
  focusKey,
  rechecking,
  onDeviceChange,
}: {
  preview: PreviewState;
  phase: InspectionPass;
  findings: readonly (StageFinding & { status: 'open' | 'accepted' })[];
  repaired?: TaggedMeasuredFinding;
  recheckingFinding?: TaggedMeasuredFinding;
  focusKey?: string;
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
  const focus =
    recheckingFinding && measuresDevice(recheckingFinding, preview.device)
      ? { finding: recheckingFinding, status: 'rechecking' as const }
      : (visible.find(({ finding }) => finding.key === focusKey) ?? visible[0]);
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
      marked.push(target);
    }

    return () => {
      for (const target of marked) {
        delete target.dataset.stageFinding;
        delete target.dataset.stageFindingState;
      }
    };
  }, [visible]);

  return (
    <div
      className={styles.stageProof}
      ref={frame}
      data-release-stage=""
      data-inspection-pass={phase}
    >
      <Stage
        preview={preview}
        label={control.stageLabel}
        caption={rechecking ? control.stageRechecking : control.stage[phase]}
        notes={notes}
        onDeviceChange={onDeviceChange}
      />
    </div>
  );
}
