import { act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALL_AI_NO_REVIEW, BALANCED_CLEAN } from '../../engine/presets';
import { DOM_CHECK_IDS } from '../../engine/types';
import { DOM_CHECKS, type DomViolation } from '../checks';
import { reconcilePreflight, runPreflight } from '../runPreflight';

afterEach(() => {
  vi.restoreAllMocks();
});

function violation(
  check: DomViolation['check'],
  source: DomViolation['source'],
): DomViolation {
  return {
    check,
    source,
    element: document.createElement('div'),
    detail: `${check}: ${source}`,
  };
}

describe('preflight reconciliation', () => {
  it('requires an exact check and source match and deduplicates measurements', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const state = { ...ALL_AI_NO_REVIEW, accepted: ['defect:core'] };
    const result = reconcilePreflight(state, [
      violation('overflow', 'defect:core'),
      violation('overflow', 'defect:core'),
      violation('overflow', null),
      violation('contrast', 'defect:core'),
    ]);

    expect(result.filter(({ detection }) => detection === 'dom')).toEqual([
      expect.objectContaining({
        key: 'defect:core',
        check: 'overflow',
        measured: true,
        status: 'accepted',
      }),
    ]);
    expect(
      result.filter(({ detection }) => detection === 'unexpected'),
    ).toEqual([
      expect.objectContaining({ check: 'overflow', measured: true }),
      expect.objectContaining({ check: 'contrast', measured: true }),
    ]);
    expect(errors).toHaveBeenCalledWith(
      '[preflight] predicted but not measured',
      'missingLayer:mobile',
    );
  });

  it('maps the mobile source to a measured missing layer and keeps model rules separate', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const result = reconcilePreflight(ALL_AI_NO_REVIEW, [
      violation('overflow', 'layer:mobile'),
    ]);

    expect(result.filter(({ detection }) => detection === 'dom')).toEqual([
      expect.objectContaining({
        key: 'missingLayer:mobile',
        source: { kind: 'missingLayer', layer: 'mobile' },
        measured: true,
      }),
    ]);
    const rules = result.filter((finding) => finding.detection === 'rule');
    expect(rules.map(({ check }) => check)).toEqual(['stateLost', 'noTests']);
    for (const rule of rules) {
      expect(rule.note).toMatch('В реальном проекте');
      expect(rule.measured).toBeUndefined();
    }
  });
});

describe('offscreen preflight', () => {
  it('runs each DOM check on the contract device roots and unmounts afterwards', async () => {
    const seen = new Map<string, string[]>();
    for (const check of DOM_CHECK_IDS) {
      vi.spyOn(DOM_CHECKS, check).mockImplementation((root) => {
        expect(root.matches('[data-preview][inert]')).toBe(true);
        expect(root.getAttribute('data-stage')).toBe('assembled');
        expect(root.getAttribute('data-animate')).toBe('off');
        const device = root.getAttribute('data-device');
        seen.set(check, [...(seen.get(check) ?? []), device ?? '']);
        return [];
      });
    }
    await act(async () => {
      expect(await runPreflight(BALANCED_CLEAN)).toEqual([]);
    });

    expect(Object.fromEntries(seen)).toEqual({
      overflow: ['phone'],
      contrast: ['phone', 'desktop'],
      tapTarget: ['phone'],
      altText: ['phone', 'desktop'],
      accessibleName: ['phone', 'desktop'],
    });
    expect(document.querySelector('[data-preflight-measurement]')).toBeNull();
  });

  it('cancels the pending frame and removes the mount when aborted', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(912);
    const cancelFrame = vi.spyOn(window, 'cancelAnimationFrame');
    const controller = new AbortController();
    await act(async () => {
      const pending = runPreflight(BALANCED_CLEAN, {
        signal: controller.signal,
      });
      await Promise.resolve();
      expect(
        document.querySelector('[data-preflight-measurement]'),
      ).not.toBeNull();
      controller.abort();
      await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    });
    expect(cancelFrame).toHaveBeenCalledWith(912);
    expect(document.querySelector('[data-preflight-measurement]')).toBeNull();
  });
});
