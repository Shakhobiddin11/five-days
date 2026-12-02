import type { BlockKind, EvidenceIssue, FencedBlock } from './types';

const OPEN = /^ {0,3}(`{3,}|~{3,})(.*)$/;

interface OpenFence {
  char: string;
  length: number;
  kind: BlockKind | null;
  line: number;
  content: string[];
}

function closes(line: string, fence: OpenFence): boolean {
  const match = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(line);
  return (
    !!match && match[1]![0] === fence.char && match[1]!.length >= fence.length
  );
}

/**
 * Extracts fenced code blocks whose info string starts with one of `kinds`
 * (CommonMark fences: ``` or ~~~, ≥ 3, indented ≤ 3 spaces; a fence closes
 * only with the same character and at least the same length).
 *
 * Fences nested inside another fence are content, not blocks, so the example
 * in SPEC §10.2 (a ```worklog inside a ````markdown fence) is not extracted.
 * An unterminated `worklog`/`decision` fence is an error.
 */
export function extractFencedBlocks(
  markdown: string,
  file: string,
  kinds: readonly BlockKind[] = ['worklog', 'decision'],
): { blocks: FencedBlock[]; issues: EvidenceIssue[] } {
  const lines = markdown.split(/\r?\n/);
  const blocks: FencedBlock[] = [];
  const issues: EvidenceIssue[] = [];
  let open: OpenFence | null = null;

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    if (open) {
      if (closes(line, open)) {
        if (open.kind)
          blocks.push({
            kind: open.kind,
            file,
            fenceLine: open.line,
            contentLine: open.line + 1,
            text: open.content.join('\n'),
          });
        open = null;
      } else {
        open.content.push(line);
      }
      return;
    }
    const match = OPEN.exec(line);
    if (!match) return;
    const fence = match[1]!;
    const info = match[2]!.trim();
    // Backtick fences may not have backticks in the info string (CommonMark).
    if (fence[0] === '`' && info.includes('`')) return;
    const word = info.split(/\s+/)[0] ?? '';
    open = {
      char: fence[0]!,
      length: fence.length,
      kind: (kinds as readonly string[]).includes(word)
        ? (word as BlockKind)
        : null,
      line: lineNumber,
      content: [],
    };
  });

  const unterminated = open as OpenFence | null;
  if (unterminated?.kind) {
    issues.push({
      severity: 'error',
      code: 'unterminated-fence',
      message: `\`${unterminated.kind}\` block is never closed`,
      file,
      line: unterminated.line,
    });
  }
  return { blocks, issues };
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
 * Lines inside fenced blocks never start or end a section.
 */
export function extractNarrativeSections(markdown: string): NarrativeSection[] {
  const sections: NarrativeSection[] = [];
  let current: NarrativeSection | null = null;
  let fence: { char: string; length: number } | null = null;

  markdown.split(/\r?\n/).forEach((line, index) => {
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1]!;
      if (!fence) fence = { char: marker[0]!, length: marker.length };
      else if (
        marker[0] === fence.char &&
        marker.length >= fence.length &&
        /^ {0,3}(`{3,}|~{3,})\s*$/.test(line)
      )
        fence = null;
    } else if (!fence) {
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
