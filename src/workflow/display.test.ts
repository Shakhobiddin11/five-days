import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseEvidence } from '../evidence';
import type { PublicSession } from '../evidence/public';
import {
  evidenceBasis,
  EXTENSION_ALIAS,
  EXTENSION_RU,
  MODEL_ALIAS,
  needsTitle,
  OWNER_ENTRY_RU,
  ownerEntry,
  planCell,
  SESSION_TITLE_RU,
  sessionTitle,
  textLang,
} from './display';
import { DUTIES, MEASURED, ROLES, STORIES } from './overview.ru';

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
    // An English task needs a summary; a task recorded in Russian is its own
    // title. Either way, every session ends up with a Russian title.
    const missing = parsed.sessions
      .filter((s) => needsTitle(s) && !(s.id in SESSION_TITLE_RU))
      .map((s) => s.id);
    expect(missing).toEqual([]);
    expect(Object.keys(SESSION_TITLE_RU).filter((id) => !byId.has(id))).toEqual(
      [],
    );
  });

  it('never replaces a task that was already recorded in Russian', () => {
    const redundant = parsed.sessions
      .filter((s) => !needsTitle(s) && s.id in SESSION_TITLE_RU)
      .map((s) => s.id);
    expect(redundant).toEqual([]);
  });

  it('accepts Russian-original sessions through the same title path', () => {
    const russian = parsed.sessions.filter((s) => !needsTitle(s));
    for (const s of russian) {
      expect(textLang(s.task), s.id).toBe('ru');
      expect(sessionTitle(s as never), s.id).toBe(s.task);
    }
  });

  it('translates every English owner entry one-to-one, in order', () => {
    for (const s of parsed.sessions) {
      const own = s.myChanges ?? [];
      const english = own.filter((text) => textLang(text) === 'en');
      if (english.length === 0) {
        // Nothing to translate: Russian entries are shown as recorded.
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

  it('backs every owner duty with sessions that record the owner', () => {
    for (const duty of DUTIES) {
      expect(duty.sessions.length, duty.title).toBeGreaterThan(0);
      for (const id of duty.sessions) {
        const s = byId.get(id);
        expect(s, `${duty.title} ${id}`).toBeDefined();
        expect(
          s!.actor === 'me' || (s!.myChanges?.length ?? 0) > 0,
          `${duty.title} ${id}`,
        ).toBe(true);
      }
    }
  });

  it('marks the owner-retold ChatGPT records as retrospective, and no others', () => {
    const retro = parsed.sessions
      .filter((s) => evidenceBasis(s as never).retrospective)
      .map((s) => s.id);
    for (const id of [
      's-2026-12-02-62',
      's-2026-12-02-63',
      's-2026-12-02-64',
      's-2026-12-02-65',
    ])
      expect(retro, id).toContain(id);
    // A verbatim report kept at the time, and an owner session that only
    // links a file named "owner-recap", are not retrospectives.
    expect(retro).not.toContain('s-2026-12-02-09');
    expect(retro).not.toContain('s-2026-12-02-60');
    // Every label rests on what the record itself says.
    for (const id of retro) {
      const s = byId.get(id)!;
      const said = [s.context ?? '', ...(s.verification ?? [])].join(' ');
      expect(said, id).toMatch(/ретроспектив|retrospective|пересказ/i);
    }
  });

  it('describes concept work as the log records it, for both tools', () => {
    const chatgpt = ROLES.find((r) => r.actor === 'chatgpt')!;
    const claude = ROLES.find((r) => r.actor === 'claude-code')!;
    expect(byId.get('s-2026-12-02-01')!.outcome).toMatch(/^9 concepts/);
    expect(claude.did).toMatch(/девять концепций/);
    expect(byId.get('s-2026-12-02-62')!.outcome).toMatch(/FIVE DAYS/);
    expect(chatgpt.did).toMatch(/FIVE DAYS/);
    // Neither is presented as the sole author of the concept; the owner
    // took part in choosing it and made the final decisions.
    for (const role of [chatgpt, claude])
      expect(role.did).not.toMatch(/автор концепции|придумал/i);
    const owner = ROLES.find((r) => r.actor === 'me')!;
    expect(owner.did).toMatch(/выборе концепции/);
    expect(owner.did).toMatch(/итоговые продуктовые решения/);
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

describe('language of recorded text', () => {
  it('reads the majority script, not the first Latin word', () => {
    expect(
      textLang('Переработать вход по утверждённому направлению P7.1.'),
    ).toBe('ru');
    expect(
      textLang(
        'Chromium: 288 состояний и 832 совпавших измерения, без расхождений',
      ),
    ).toBe('ru');
    expect(textLang('Review Phase 1 and 2 independently')).toBe('en');
    expect(textLang('Fixed the РЕАЛЬНО badge on every receipt card')).toBe(
      'en',
    );
    expect(textLang('832 / 288')).toBe('en');
  });

  it('shows a Russian owner entry as recorded, an English one translated', () => {
    const base: Omit<PublicSession, 'myChanges'> = {
      id: 's-2026-12-02-11',
      date: '2026-01-01',
      phase: 'release',
      actor: 'me',
      task: 't',
      outcome: 'o',
      provenance: 'real',
      durationMin: null,
      aiErrors: [],
      verification: [],
      extensions: [],
      commits: [],
      promptFileExists: false,
    };
    expect(
      ownerEntry({ ...base, myChanges: ['Проверил сайт на телефоне.'] }, 0),
    ).toBeUndefined();
    expect(
      ownerEntry({ ...base, myChanges: ['The owner deployed Phase 0.'] }, 0),
    ).toBe(OWNER_ENTRY_RU['s-2026-12-02-11']![0]);
  });
});
