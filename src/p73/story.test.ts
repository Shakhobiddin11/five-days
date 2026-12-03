import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeRunQuery } from '../app/runUrl';
import { parseHash } from '../app/router';
import { FEATURES, MANDATORY_FEATURE_IDS } from '../content/scenario.ru';
import { dayTwoHref } from './handoff';
import { PROOF, REQUIREMENTS, TEMPTATIONS } from './story.ru';

const decisions = readFileSync('DECISIONS.md', 'utf8');
const worklog = readFileSync('AI_WORKLOG.md', 'utf8');
const decision = (id: string) => {
  const at = decisions.indexOf(`id: ${id}\n`);
  return at < 0 ? null : decisions.slice(at, decisions.indexOf('```', at));
};

describe('P7.3 prototype story rests on the record', () => {
  const refs = [
    ...PROOF.mine.flatMap((m) => m.refs),
    ...PROOF.modelWeekRefs,
    ...PROOF.chronologyRefs,
  ];

  it('cites only decisions and sessions that exist', () => {
    for (const ref of refs)
      if (ref.startsWith('D-')) expect(decision(ref), ref).not.toBeNull();
      else expect(worklog, ref).toContain(`id: ${ref}\n`);
  });

  it('says the author kept no optional idea, as D-038…D-043 record', () => {
    const optional = FEATURES.filter((f) => !f.mandatory);
    expect(optional).toHaveLength(6);
    for (const f of optional) {
      const record = decisions
        .split('```decision')
        .find((block) => block.includes(`feature: ${f.id}\n`));
      expect(record, f.id).toMatch(/kept: false/);
    }
    expect(PROOF.mineTitle).toMatch(/ни одной из шести/);
  });

  it('quotes the model week exactly as D-045 approved it', () => {
    const d045 = decision('D-045')!;
    expect(d045).toMatch(
      /25\.5 model hours, with 8 for build, 3\.5 for review and 14 for quality/,
    );
    expect(PROOF.modelWeek).toMatch(/25,5 ч/);
    expect(PROOF.modelWeek).toMatch(/8 ч/);
    expect(PROOF.modelWeek).toMatch(/17,5 ч/); // 3,5 review + 14 quality
  });

  it('turns every mandatory feature into exactly one brief line', () => {
    expect(REQUIREMENTS.map((r) => r.feature).sort()).toEqual(
      [...MANDATORY_FEATURE_IDS].sort(),
    );
    // Only «Ссылка на результат» is the author's own requirement (D-016).
    expect(
      REQUIREMENTS.filter((r) => r.source === 'own').map((r) => r.feature),
    ).toEqual(['share']);
  });

  it('offers a temptation line for every optional feature', () => {
    for (const f of FEATURES.filter((x) => !x.mandatory))
      expect(TEMPTATIONS[f.id], f.id).toBeTruthy();
  });

  it('hands the plan to the current Day 2 as a valid run', () => {
    const plan = [...MANDATORY_FEATURE_IDS, 'chat' as const];
    const { route, params, query } = parseHash(dayTwoHref(plan));
    expect(route).toBe('day');
    expect(params.day).toBe(2);
    const { state, invalid } = decodeRunQuery(query);
    expect(invalid).toBe(false);
    expect(state.step).toBe('day2');
    expect([...state.kept].sort()).toEqual([...plan].sort());
  });
});
