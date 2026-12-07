import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseEvidence } from '../../evidence';
import { fiveStory } from './five.ru';
import { threeStory } from './three.ru';

it('ties review and release proof to genuine journal records and decision IDs', () => {
  const read = (file: string) => ({ file, text: readFileSync(file, 'utf8') });
  const evidence = parseEvidence(
    { worklog: read('AI_WORKLOG.md'), decisions: read('DECISIONS.md') },
    { mode: 'strict', fileExists: existsSync },
  );
  expect(
    evidence.issues.filter(({ severity }) => severity === 'error'),
  ).toEqual([]);
  const sessions = new Map(
    evidence.sessions.map((session) => [session.id, session]),
  );
  const decisions = new Set(evidence.decisions.map(({ id }) => id));

  for (const story of [threeStory, fiveStory]) {
    for (const point of story.proof.points) {
      expect(point.refs.length).toBeGreaterThan(0);
      for (const ref of point.refs) {
        if (ref.startsWith('D-')) expect(decisions.has(ref), ref).toBe(true);
        else expect(sessions.get(ref)?.provenance, ref).toBe('real');
      }
    }
  }

  expect(sessions.get('s-2026-12-02-07')?.actor).toBe('claude-code');
  expect(sessions.get('s-2026-12-02-08')?.actor).toBe('codex');
  expect(sessions.get('s-2026-12-02-11')?.actor).toBe('me');
});
