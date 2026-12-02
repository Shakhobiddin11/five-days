import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseEvidence } from '../evidence';
import {
  EXTENSION_ALIAS,
  EXTENSION_RU,
  MODEL_ALIAS,
  OWNER_ENTRY_RU,
  planCell,
  SESSION_TITLE_RU,
} from './display';
import { MEASURED, ROLES, STORIES } from './overview.ru';

// The Russian layer is checked against the real record: a summary may only
// exist for a recorded session, and may never drift from what it retells.
const read = (file: string) => ({ file, text: readFileSync(file, 'utf8') });
const parsed = parseEvidence(
  { worklog: read('AI_WORKLOG.md'), decisions: read('DECISIONS.md') },
  { mode: 'lenient', fileExists: () => true },
);
const byId = new Map(parsed.sessions.map((s) => [s.id, s]));
const worklog = read('AI_WORKLOG.md').text;

describe('Russian summaries match the real AI_WORKLOG.md', () => {
  it('has a Russian title for every recorded session, and no stale ones', () => {
    expect(parsed.sessions.filter((s) => !(s.id in SESSION_TITLE_RU))).toEqual(
      [],
    );
    expect(Object.keys(SESSION_TITLE_RU).filter((id) => !byId.has(id))).toEqual(
      [],
    );
  });

  it('translates every owner entry one-to-one, in order', () => {
    for (const s of parsed.sessions) {
      const own = s.myChanges ?? [];
      if (own.length === 0) {
        expect(OWNER_ENTRY_RU[s.id], s.id).toBeUndefined();
        continue;
      }
      expect(OWNER_ENTRY_RU[s.id]?.length, s.id).toBe(own.length);
    }
  });

  it('never presents an owner entry as a code change', () => {
    for (const lines of Object.values(OWNER_ENTRY_RU))
      for (const line of lines)
        expect(line).not.toMatch(/написал код|переписал|реализовал/i);
  });

  it('builds every story from recorded sessions with the stated actor', () => {
    for (const story of STORIES)
      for (const step of story.steps) {
        const session = byId.get(step.session);
        expect(session, `${story.id} ${step.session}`).toBeDefined();
        if (step.actor === 'me')
          // An owner step retells that session's recorded owner entry.
          expect(session!.myChanges?.length, step.session).toBeGreaterThan(0);
        else expect(session!.actor, step.session).toBe(step.actor);
        if (step.commit)
          expect(session!.commits ?? [], step.session).toContain(step.commit);
      }
    expect(byId.has(MEASURED.session)).toBe(true);
    expect(byId.get(MEASURED.session)!.outcome).toMatch(/832/);
    expect(byId.get(MEASURED.session)!.outcome).toMatch(/288/);
  });

  it('gives each role only to an actor present in the log', () => {
    const actors = new Set(parsed.sessions.map((s) => s.actor));
    for (const role of ROLES)
      expect(actors.has(role.actor), role.actor).toBe(true);
  });
});

describe('normalized names refer to the same verified identity', () => {
  it('merges model spellings only within one actor', () => {
    for (const [alias, name] of Object.entries(MODEL_ALIAS)) {
      const actors = new Set(
        parsed.sessions
          .filter((s) => s.model === alias || s.model === name)
          .map((s) => s.actor),
      );
      expect([...actors], alias).toEqual(['claude-code']);
    }
  });

  it('merges extension spellings that are both recorded', () => {
    for (const [alias, name] of Object.entries(EXTENSION_ALIAS)) {
      expect(worklog).toContain(alias);
      expect(worklog).toContain(name);
    }
  });

  it('describes every recorded extension in Russian', () => {
    const recorded = new Set(
      parsed.sessions.flatMap((s) =>
        (s.extensions ?? []).map((e) => EXTENSION_ALIAS[e] ?? e),
      ),
    );
    expect([...recorded].filter((e) => !EXTENSION_RU[e])).toEqual([]);
  });

  it('localizes every text cell of the §2 plan table', () => {
    const table = parsed.narrative.find((b) => b.number === 2)?.table ?? [];
    expect(table.length).toBeGreaterThan(1);
    const untranslated = table
      .flat()
      .filter((cell) => /[A-Za-z]/.test(cell) && planCell(cell) === cell);
    expect(untranslated).toEqual([]);
  });
});
