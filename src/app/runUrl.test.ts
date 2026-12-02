import { describe, expect, it } from 'vitest';
import { normalize } from '../engine/normalize';
import {
  ALL_AI_NO_REVIEW,
  ALL_SELF_MIN,
  BALANCED_CLEAN,
  createRun,
  MAX_FEATURES,
  MY_WEEK,
} from '../engine/presets';
import { reducer } from '../engine/reducer';
import { FEATURE_IDS, LAYER_IDS } from '../engine/types';
import {
  decodeRun,
  decodeRunQuery,
  encodeRun,
  MAX_RUN_TOKEN_LENGTH,
  withRunQuery,
} from './runUrl';

const cases = {
  fresh: createRun(),
  ALL_AI_NO_REVIEW,
  ALL_SELF_MIN,
  BALANCED_CLEAN,
  MAX_FEATURES,
  MY_WEEK,
};
const encodeJson = (value: unknown) =>
  `v1.${btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;

describe('versioned URL state', () => {
  it.each(Object.entries(cases))('round-trips the %s run', (_, state) => {
    const token = encodeRun(state);
    expect(token).toMatch(/^v1\.[A-Za-z0-9_-]+$/);
    expect(decodeRun(token)).toEqual({
      state: normalize(state),
      invalid: false,
    });
    expect(`#/day/5?run=${token}`.length).toBeLessThan(1000);
  });

  it.each(Object.entries({ ALL_AI_NO_REVIEW, BALANCED_CLEAN }))(
    'round-trips the checked %s run without invalidating preflight',
    (_, preset) => {
      const checked = reducer(preset, { type: 'RUN_PREFLIGHT' });
      expect(checked.preflightRun).toBe(true);
      expect(decodeRunQuery(withRunQuery('', checked))).toEqual({
        state: checked,
        invalid: false,
      });
    },
  );

  it('invalidates a checked run when restoring it repairs the plan', () => {
    const checked = reducer(ALL_AI_NO_REVIEW, { type: 'RUN_PREFLIGHT' });
    const stale = {
      ...checked,
      kept: checked.kept.filter((id) => id !== 'core'),
    };

    expect(decodeRun(encodeRun(stale))).toEqual({
      state: { ...checked, preflightRun: false },
      invalid: false,
    });
  });

  it('encodes identical choices identically regardless of array and record order', () => {
    const reversed = {
      ...BALANCED_CLEAN,
      kept: [...BALANCED_CLEAN.kept].reverse(),
      executors: Object.fromEntries(
        Object.entries(BALANCED_CLEAN.executors).reverse(),
      ),
      reviewed: [...BALANCED_CLEAN.reviewed].reverse(),
      layers: [...BALANCED_CLEAN.layers].reverse(),
    };
    expect(encodeRun(reversed)).toBe(encodeRun(BALANCED_CLEAN));
  });

  it('keeps bounded maximal fields below the share URL budget', () => {
    const state = {
      ...MAX_FEATURES,
      reviewed: [...FEATURE_IDS],
      layers: [...LAYER_IDS],
      fixedDefects: [...FEATURE_IDS],
      accepted: [
        ...FEATURE_IDS.map((id) => `defect:${id}`),
        ...LAYER_IDS.map((id) => `missingLayer:${id}`),
      ],
    };
    const token = encodeRun(state);
    expect(token.length).toBeLessThan(MAX_RUN_TOKEN_LENGTH);
    expect(
      `https://five-days-rho.vercel.app/#/finale?run=${token}`.length,
    ).toBeLessThan(1000);
    expect(decodeRun(token).invalid).toBe(false);
  });

  it.each([
    '',
    'v2.ABCD',
    'v1.',
    'v1.@@@',
    'v1.a',
    'v1.' + 'x'.repeat(901),
    encodeJson({ not: 'a run' }),
    encodeJson(['invalid']),
  ])('recovers from invalid run %s', (value) => {
    expect(decodeRun(value)).toEqual({ state: createRun(), invalid: true });
  });

  it('rejects out-of-range values before indexing the v1 tables', () => {
    const payload = JSON.parse(
      atob(
        encodeRun(createRun()).slice(3).replace(/-/g, '+').replace(/_/g, '/'),
      ),
    ) as { k: number[] };
    payload.k = [999];
    expect(decodeRun(encodeJson(payload))).toEqual({
      state: createRun(),
      invalid: true,
    });
  });

  it('preserves unrelated raw parameters and recovers from duplicated runs', () => {
    const token = encodeRun(BALANCED_CLEAN);
    const query = `run=bad&x=%2f+1&x=%25%zz&run=${token}`;
    expect(decodeRunQuery(query).invalid).toBe(true);
    expect(decodeRunQuery('x=%25%zz')).toEqual({
      state: createRun(),
      invalid: false,
    });
    expect(withRunQuery(query, BALANCED_CLEAN)).toBe(
      `x=%2f+1&x=%25%zz&run=${token}`,
    );
    expect(decodeRunQuery(withRunQuery(query, BALANCED_CLEAN)).state).toEqual(
      normalize(BALANCED_CLEAN),
    );
  });
});
