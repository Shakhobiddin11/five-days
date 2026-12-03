import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FEATURES, FEATURE_BY_ID, LAYERS } from '../../content/scenario.ru';
import {
  ALL_AI_NO_REVIEW,
  ALL_SELF_MIN,
  BALANCED_CLEAN,
} from '../../engine/presets';
import { predictedFindings } from '../../engine/selectors';
import type { PreflightFinding } from '../../qa/runPreflight';
import { RECAP, recapRows } from './finale.ru';
import { REASONS } from './reasons.ru';
import { PROOF_FOUR, polishPrevious, polishVerdict } from './four.ru';
import { PROOF } from './one.ru';
import { PROOF_TWO, ROLES } from './two.ru';

const decisions = readFileSync('DECISIONS.md', 'utf8');
const worklog = readFileSync('AI_WORKLOG.md', 'utf8');
const decision = (id: string) => {
  const at = decisions.indexOf(`id: ${id}\n`);
  return at < 0 ? null : decisions.slice(at, decisions.indexOf('```', at));
};
const session = (id: string) => {
  const at = worklog.indexOf(`id: ${id}\n`);
  return at < 0 ? null : worklog.slice(at, worklog.indexOf('```', at));
};

const ALL_REFS = [
  ...PROOF.real.points.flatMap((p) => p.refs),
  ...PROOF.real.model.refs,
  ...PROOF.realRefs,
  ...PROOF_TWO.real.points.flatMap((p) => p.refs),
  ...PROOF_TWO.real.model.refs,
  ...PROOF_FOUR.real.points.flatMap((p) => p.refs),
  ...PROOF_FOUR.real.model.refs,
  ...RECAP.chapters.flatMap((chapter) => chapter.refs),
];

describe('P7.3 chapters rest on the record', () => {
  it('cite only decisions and sessions that exist', () => {
    for (const ref of ALL_REFS)
      if (ref.startsWith('D-')) expect(decision(ref), ref).not.toBeNull();
      else expect(session(ref), ref).not.toBeNull();
  });

  it('chapter 1: the author kept none of the six ideas (D-038…D-043)', () => {
    const optional = FEATURES.filter((f) => !f.mandatory);
    expect(optional).toHaveLength(6);
    for (const f of optional) {
      const record = decisions
        .split('```decision')
        .find((block) => block.includes(`feature: ${f.id}\n`));
      expect(record, f.id).toMatch(/kept: false/);
    }
  });

  it('the model week is quoted exactly as D-045 approved it', () => {
    expect(decision('D-045')).toMatch(
      /25\.5 model hours, with 8 for build, 3\.5 for review and 14 for quality/,
    );
    expect(PROOF.real.model.text).toMatch(/25,5 ч.*8 ч.*17,5 ч/);
    expect(PROOF_TWO.real.model.text).toMatch(/8 ч на сборку вместо 18 ч/);
    expect(PROOF_FOUR.real.model.text).toMatch(/14 ч.*8 ч/);
    // 18 h is the manual cost of the six mandatory features in the model.
    const manual = FEATURES.filter((f) => f.mandatory).reduce(
      (h, f) => h + f.hours.self,
      0,
    );
    expect(manual).toBe(18);
    expect(LAYERS.reduce((h, l) => h + l.hours, 0)).toBe(14);
  });

  it('chapter 2: the roles match D-008 and the sessions that show them', () => {
    expect(decision('D-008')).not.toBeNull();
    expect(session('s-2026-12-02-04')).toMatch(/actor: chatgpt/);
    expect(session('s-2026-12-02-06')).toMatch(/actor: codex/);
    expect(session('s-2026-12-02-07')).toMatch(/actor: claude-code/);
    expect(session('s-2026-12-02-11')).toMatch(/Samsung/);
    for (const f of FEATURES)
      expect(ROLES[FEATURE_BY_ID[f.id].aiTool]).toBeDefined();
  });

  it('chapter 4: the 832/0 sweep is quoted from s-2026-12-02-18', () => {
    expect(session('s-2026-12-02-18')).toMatch(
      /all 832 expected DOM findings across 288 simulation states, with zero missing and zero unexpected/,
    );
    expect(decision('D-044')).toMatch(/five implemented quality layers/);
  });

  it('words the reasons exactly as the owner approved them', () => {
    // Owner approval: reason 1, then reasons 2, 3 and 5 "as written"
    // (2026-12-03). Changing any wording needs the owner again.
    expect(REASONS.map((r) => r.text)).toEqual([
      'Я сокращаю объём раньше, чем он съест время на проверку.',
      'Я ускоряюсь с AI, но не отдаю ему ответственность.',
      'Я не верю отчёту AI на слово — я проверяю поведение.',
      'Я выпускаю с названными рисками, а не наугад.',
    ]);
    expect(REASONS.map((r) => r.chapter)).toEqual([1, 2, 3, 5]);
    expect(PROOF.real.reason).toBe(REASONS[0]!.text);
    for (const ref of REASONS.flatMap((r) => r.refs))
      if (ref.startsWith('D-')) expect(decision(ref), ref).not.toBeNull();
      else expect(session(ref), ref).not.toBeNull();
  });

  it('uses the actual review decision in chapter 4 and its recap', () => {
    expect(polishPrevious(ALL_SELF_MIN)).toMatch(/собрали сами/);
    expect(polishPrevious(ALL_AI_NO_REVIEW)).toMatch(/пропустили/);
    expect(polishPrevious(BALANCED_CLEAN)).toMatch(/нашли и закрыли/);
    expect(recapRows(ALL_SELF_MIN)[2]?.yours).toMatch(/историческим примером/);
    expect(recapRows(ALL_AI_NO_REVIEW)[2]?.yours).toMatch(/пропустили/);
    expect(recapRows(BALANCED_CLEAN)[2]?.yours).toMatch(/нашли и закрыли/);
  });

  it('associates preflight checks with the quality layers that supply them', () => {
    expect(polishVerdict(['motion', 'mobile', 'tests', 'a11y'])).not.toContain(
      '«Дизайн»',
    );
    expect(polishVerdict(['motion', 'tests', 'a11y'])).toContain(
      '«Мобильная адаптация»',
    );
    expect(polishVerdict(LAYERS.map((layer) => layer.id))).toBe(
      PROOF_FOUR.real.all,
    );
  });

  it('summarizes unchecked, restored, and actual preflight reports independently', () => {
    const outcome = (
      state: typeof ALL_AI_NO_REVIEW,
      report?: readonly PreflightFinding[],
    ) => recapRows(state, report)[4]?.yours;
    const predicted = predictedFindings(ALL_AI_NO_REVIEW).find(
      (finding) => finding.detection === 'dom',
    );
    if (!predicted)
      throw new Error('Expected the no-review plan to have a DOM finding');
    const measured = {
      ...predicted,
      detection: 'dom',
      measured: true,
    } as const;
    const unchecked = { ...ALL_AI_NO_REVIEW, accepted: [measured.key] };
    const checked = { ...unchecked, preflightRun: true };
    expect(outcome(unchecked, [measured])).toMatch(/без браузерной проверки/);
    expect(outcome(checked)).toMatch(/Отчёт с измерениями.*недоступен/);
    expect(outcome(checked, [])).toMatch(/не дали замечаний/);
    expect(outcome(checked, [measured])).toMatch(/принято 1 риск/);
    expect(outcome({ ...checked, accepted: [] }, [measured])).not.toContain(
      'принято',
    );
  });
});
