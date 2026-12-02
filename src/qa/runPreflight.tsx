import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { predictedFindings, previewState } from '../engine/selectors';
import {
  DOM_CHECK_IDS,
  type CheckId,
  type Finding,
  type RunState,
} from '../engine/types';
import { Preview } from '../preview/Preview';
import { DOM_CHECKS, type DomCheckId, type DomViolation } from './checks';
import { RULE_CHECK_NOTES } from './ruleChecks';
import './preflight.css';

export type PreflightFinding =
  | (Finding & { detection: 'dom'; measured: true })
  | (Finding & { detection: 'rule'; note: string; measured?: never })
  | {
      detection: 'unexpected';
      measured: true;
      key: string;
      check: DomCheckId;
      title: string;
      impact: string;
    };

const unexpectedImpacts: Record<DomCheckId, string> = {
  overflow: 'Часть содержимого выходит за край превью.',
  contrast: 'Текст трудно различить на фоне.',
  tapTarget: 'По элементу трудно попасть пальцем.',
  altText: 'У изображения нет текстовой альтернативы.',
  accessibleName: 'Экранный диктор не сообщит назначение элемента.',
};

const violationKey = (check: CheckId, source: string | null) =>
  `${check}|${source ?? ''}`;

export function reconcilePreflight(
  state: RunState,
  violations: readonly DomViolation[],
): PreflightFinding[] {
  const measured = new Map(
    violations.map((violation) => [
      violationKey(violation.check, violation.source),
      violation,
    ]),
  );
  const result: PreflightFinding[] = [];

  for (const finding of predictedFindings(state)) {
    if (finding.detection === 'rule') {
      const note = RULE_CHECK_NOTES[finding.check];
      if (!note)
        throw new Error(`Missing note for model rule ${finding.check}`);
      result.push({ ...finding, detection: 'rule', measured: undefined, note });
      continue;
    }

    const source =
      finding.source.kind === 'defect'
        ? `defect:${finding.source.feature}`
        : `layer:${finding.source.layer}`;
    const key = violationKey(finding.check, source);
    if (measured.delete(key)) {
      result.push({ ...finding, detection: 'dom', measured: true });
    } else if (import.meta.env.DEV) {
      console.error('[preflight] predicted but not measured', finding.key);
    }
  }

  for (const [key, violation] of measured) {
    if (import.meta.env.DEV)
      console.error('[preflight] measured but not predicted', violation.detail);
    result.push({
      key: `unexpected:${key}`,
      check: violation.check,
      detection: 'unexpected',
      measured: true,
      title: 'Неожиданная находка',
      impact: unexpectedImpacts[violation.check],
    });
  }

  return result;
}

const devices = ['phone', 'desktop'] as const;
const checksByDevice = {
  phone: DOM_CHECK_IDS,
  desktop: ['contrast', 'altText', 'accessibleName'],
} as const satisfies Record<(typeof devices)[number], readonly DomCheckId[]>;

function nextFrame(signal?: AbortSignal): Promise<void> {
  signal?.throwIfAborted();
  return new Promise((resolve, reject) => {
    const frame = window.requestAnimationFrame(() => {
      signal?.removeEventListener('abort', abortFrame);
      resolve();
    });
    function abortFrame() {
      window.cancelAnimationFrame(frame);
      reject(signal?.reason);
    }
    signal?.addEventListener('abort', abortFrame, { once: true });
  });
}

export async function runPreflight(
  state: RunState,
  { signal }: { signal?: AbortSignal } = {},
): Promise<PreflightFinding[]> {
  // An effect can start the check. Flush the measurement root outside that effect.
  await Promise.resolve();
  signal?.throwIfAborted();
  const assembled: RunState = { ...state, step: 'day5' };
  const host = document.createElement('div');
  host.setAttribute('data-preflight-measurement', '');
  host.setAttribute('aria-hidden', 'true');
  const root = createRoot(host);
  document.body.append(host);

  try {
    flushSync(() =>
      root.render(
        devices.map((device) => (
          <div key={device} data-preflight-device={device}>
            <Preview
              state={previewState(assembled, device)}
              animate={false}
              showSummary={false}
            />
          </div>
        )),
      ),
    );
    await nextFrame(signal);
    await nextFrame(signal);
    signal?.throwIfAborted();

    const violations = devices.flatMap((device) => {
      const preview = host.querySelector(
        `[data-preflight-device="${device}"] > [data-preview]`,
      );
      if (!preview) throw new Error(`Missing ${device} preflight preview`);
      return checksByDevice[device].flatMap((check) =>
        DOM_CHECKS[check](preview),
      );
    });
    return reconcilePreflight(assembled, violations);
  } finally {
    try {
      root.unmount();
    } finally {
      host.remove();
    }
  }
}
