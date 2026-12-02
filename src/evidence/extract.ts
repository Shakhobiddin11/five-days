import type { BlockKind, EvidenceIssue, FencedBlock } from './types';

const KINDS: readonly BlockKind[] = ['worklog', 'decision'];
const OPEN = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const CLOSE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;
/** A line that looks like it was meant to open an evidence block. */
const EVIDENCE_LIKE = /^\s*(`{3,}|~{3,}).*\b(worklog|decision)\b/i;
const COMMENT_OPEN = /^ {0,3}<!--/;

export type LineRole = 'text' | 'fence' | 'comment';

export interface ScannedFence {
  /** First word of the info string, as written. */
  word: string;
  info: string;
  /** 1-based line of the opening fence. */
  line: number;
  /** 1-based line of the closing fence, or null if never closed. */
  closeLine: number | null;
  body: string[];
}

export interface MarkdownScan {
  lines: string[];
  /** Role of each line: plain text, inside/at a fence, or inside an HTML comment. */
  roles: LineRole[];
  fences: ScannedFence[];
  /** 1-based line of an HTML comment that never closes, if any. */
  unterminatedComment: number | null;
}

/**
 * One CommonMark-style pass shared by block extraction and the narrative
 * scan, so they always agree on what is a fence and what is a comment.
 *
 * - Fences: ``` or ~~~ (≥ 3), indented ≤ 3 spaces; closed only by the same
 *   character, at least the same length, and nothing but whitespace after it.
 *   A backtick fence's info string may not contain backticks.
 * - HTML comments: a line starting with `<!--` (outside a fence) opens an
 *   HTML block that runs to the first line containing `-->`. Nothing inside
 *   it is a fence or a heading, so commented-out evidence is not extracted.
 */
export function scanMarkdown(markdown: string): MarkdownScan {
  const lines = markdown.split(/\r?\n/);
  const roles: LineRole[] = [];
  const fences: ScannedFence[] = [];
  let fence: (ScannedFence & { char: string; length: number }) | null = null;
  let commentFrom: number | null = null;

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    if (fence) {
      roles.push('fence');
      const close = CLOSE.exec(line);
      if (
        close &&
        close[1]![0] === fence.char &&
        close[1]!.length >= fence.length
      ) {
        fence.closeLine = lineNumber;
        fence = null;
      } else {
        fence.body.push(line);
      }
      return;
    }
    if (commentFrom !== null) {
      roles.push('comment');
      if (line.includes('-->')) commentFrom = null;
      return;
    }
    if (COMMENT_OPEN.test(line)) {
      roles.push('comment');
      if (!line.slice(line.indexOf('<!--') + 4).includes('-->'))
        commentFrom = lineNumber;
      return;
    }
    const open = OPEN.exec(line);
    const marker = open?.[1];
    const info = open?.[2]!.trim() ?? '';
    if (!open || !marker || (marker[0] === '`' && info.includes('`'))) {
      roles.push('text');
      return;
    }
    roles.push('fence');
    fence = {
      char: marker[0]!,
      length: marker.length,
      word: info.split(/\s+/)[0] ?? '',
      info,
      line: lineNumber,
      closeLine: null,
      body: [],
    };
    fences.push(fence);
  });

  return { lines, roles, fences, unterminatedComment: commentFrom };
}

/**
 * Extracts fenced blocks whose info string starts with one of `kinds`.
 *
 * Fences nested inside another fence are content, not blocks (so the example
 * in SPEC §10.2, a ```worklog inside a ````markdown fence, is skipped), and
 * blocks inside HTML comments are not extracted.
 *
 * Errors in every mode, because each one can silently swallow evidence or
 * the TODOs in it:
 * - `unterminated-fence`: any fence (evidence or not) that never closes;
 * - `unterminated-comment`: an HTML comment that never closes;
 * - `malformed-fence`: a line outside fences and comments that mentions
 *   `worklog`/`decision` like a fence but is not a valid evidence block
 *   (wrong case or spelling of the info word, indented 4+ spaces,
 *   backticks in the info string).
 */
export function extractFencedBlocks(
  markdown: string,
  file: string,
  kinds: readonly BlockKind[] = KINDS,
): { blocks: FencedBlock[]; issues: EvidenceIssue[] } {
  const scan = scanMarkdown(markdown);
  const blocks: FencedBlock[] = [];
  const issues: EvidenceIssue[] = [];
  const error = (code: EvidenceIssue['code'], line: number, message: string) =>
    issues.push({ severity: 'error', code, message, file, line });

  for (const fence of scan.fences) {
    const kind = (KINDS as readonly string[]).includes(fence.word)
      ? (fence.word as BlockKind)
      : null;
    if (fence.closeLine === null) {
      error(
        'unterminated-fence',
        fence.line,
        `${fence.info ? `\`${fence.info}\`` : 'code'} fence is never closed; everything after it is hidden`,
      );
      continue;
    }
    if (kind) {
      if (kinds.includes(kind))
        blocks.push({
          kind,
          file,
          fenceLine: fence.line,
          contentLine: fence.line + 1,
          text: fence.body.join('\n'),
        });
    } else if (EVIDENCE_LIKE.test(scan.lines[fence.line - 1]!)) {
      error(
        'malformed-fence',
        fence.line,
        `fence info \`${fence.info}\` is not \`worklog\` or \`decision\`; the block would be ignored`,
      );
    }
  }

  scan.lines.forEach((line, index) => {
    if (scan.roles[index] === 'text' && EVIDENCE_LIKE.test(line))
      error(
        'malformed-fence',
        index + 1,
        'line looks like an evidence fence but is not one (indented 4+ spaces or backticks in the info string)',
      );
  });

  if (scan.unterminatedComment !== null)
    error(
      'unterminated-comment',
      scan.unterminatedComment,
      'HTML comment is never closed; everything after it is hidden',
    );

  return { blocks, issues: issues.sort((a, b) => a.line - b.line) };
}

/** 1-based absolute line of the first top-level `key:` in a block, or the fence line. */
export function lineOfKey(block: FencedBlock, key: string): number {
  const index = block.text
    .split('\n')
    .findIndex((line) => line.startsWith(`${key}:`));
  return index < 0 ? block.fenceLine : block.contentLine + index;
}

export interface NarrativeSection {
  number: number;
  title: string;
  /** 1-based line of the `## N.` heading. */
  line: number;
  lines: string[];
}

/**
 * Splits AI_WORKLOG.md into its numbered `## N. Title` sections (SPEC §10.1).
 * Only plain-text lines can be headings: lines inside fences or HTML comments
 * never start or end a section, but still belong to the section they are in
 * (so a TODO in a comment is still reported).
 */
export function extractNarrativeSections(markdown: string): NarrativeSection[] {
  const scan = scanMarkdown(markdown);
  const sections: NarrativeSection[] = [];
  let current: NarrativeSection | null = null;

  scan.lines.forEach((line, index) => {
    if (scan.roles[index] === 'text') {
      const heading = /^## (\d+)\.\s*(.*)$/.exec(line);
      if (heading) {
        current = {
          number: Number(heading[1]),
          title: heading[2]!.trim(),
          line: index + 1,
          lines: [],
        };
        sections.push(current);
        return;
      }
      if (/^#{1,2} /.test(line)) current = null;
    }
    current?.lines.push(line);
  });
  return sections;
}
